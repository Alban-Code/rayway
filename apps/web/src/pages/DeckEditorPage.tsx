import { useTranslation } from "react-i18next"
import { DeckEditor } from "@/components/decks/editor/DeckEditor";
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
    const { leader, isPending } = useLeaderCard(leaderCode!, lang)

    // Lu à l'arrivée seulement : enregistrer ne doit pas quitter l'éditeur.
    const [savedDeckId] = useState(() => (state as EditorHistoryState | null)?.savedDeckId)

    const pickerSearch = (state as EditorHistoryState | null)?.pickerSearch
    const leaderPickerLocation = { pathname: "/decks/new", search: leaderPickerSearch(pickerSearch, search) }

    function renderContent() {
        if (isPending && !leader) return <Skeleton className="m-6 h-96" aria-busy="true" />
        // L'erreur ne compte que sans Leader : un rechargement raté ne doit pas effacer la saisie.
        if (!leader) return <p role="alert" className="p-6 text-destructive">{t("decks.leaderError")}</p>
        if (leader.category !== "Leader") return <Navigate to={leaderPickerLocation} replace />

        return <DeckEditor key={leader.code} leader={leader} />
    }

    if (savedDeckId) return <Navigate to={`/decks/${savedDeckId}/edit`} replace />

    return (
        <div className="flex flex-col h-full">
            <header className="shrink-0 flex items-center justify-between px-7 pt-5 pb-3 border-b border-border">
                <h1 className="text-3xl">{t("decks.newTitle")}</h1>
                <Button asChild variant="link"><Link to={leaderPickerLocation}>{t("decks.backToLeaders")}</Link></Button>
            </header>
            <div className="flex-1 min-h-0">
                {renderContent()}
            </div>
        </div>
    )
}
