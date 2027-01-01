import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { DeckEditor } from "@/components/decks/editor/DeckEditor";
import { Loading } from "@/components/layouts/Loading";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { leaderPickerSearch, type EditorHistoryState } from "@/lib/editorHistory";
import { useCardsFilter } from "@/lib/hooks/useCardsFilter";
import { useLeaderCard } from "@/lib/hooks/useLeaderCard";
import { useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router";

export function DeckEditorPage() {
    const { t } = useTranslation()
    const { leaderCode } = useParams<{ leaderCode: string }>()
    const { search, state } = useLocation()
    const { lang } = useCardsFilter()
    const { leader, isPending, error } = useLeaderCard(leaderCode!, lang)

    // Lu à l'arrivée seulement : enregistrer ne doit pas quitter l'éditeur.
    const [savedDeckId] = useState(() => (state as EditorHistoryState | null)?.savedDeckId)

    const pickerSearch = (state as EditorHistoryState | null)?.pickerSearch
    const leaderPickerLocation = { pathname: "/decks/new", search: leaderPickerSearch(pickerSearch, search) }

    function renderContent() {
        if (isPending && !leader) return <Loading className="p-6"><Skeleton className="h-96" /></Loading>
        // L'erreur ne compte que sans Leader : un rechargement raté ne doit pas effacer la saisie.
        if (!leader) return <p role="alert" className="p-6 text-destructive">{t(loadErrorKey(error, "decks.leaderError"))}</p>
        if (leader.category !== "Leader") return <Navigate to={leaderPickerLocation} replace />

        return <DeckEditor key={leader.code} leader={leader} leaderVariantCode={(state as EditorHistoryState | null)?.leaderVariantCode} />
    }

    if (savedDeckId) return <Navigate to={`/decks/${savedDeckId}/edit`} replace />

    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title={t("decks.newTitle")}
                actions={<Button asChild variant="link" className="px-0"><Link to={leaderPickerLocation}>{t("decks.backToLeaders")}</Link></Button>}
            />
            <div className="flex-1 min-h-0">
                {renderContent()}
            </div>
        </div>
    )
}
