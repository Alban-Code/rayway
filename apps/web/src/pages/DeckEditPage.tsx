import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { withLanguage } from "@/lib/editorHistory"
import { DeckEditor } from "@/components/decks/editor/DeckEditor";
import { Loading } from "@/components/layouts/Loading";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { SavedDeck } from "@/lib/editorHistory";
import { useCardsFilter } from "@/lib/hooks/useCardsFilter";
import { useLeaderCard } from "@/lib/hooks/useLeaderCard";
import { useSavedDeck } from "@/lib/hooks/useSavedDeck";
import { useState } from "react";
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router";

const loading = <Loading className="p-6"><Skeleton className="h-96" /></Loading>

function loadError(message: string) {
    return <p role="alert" className="p-6 text-destructive">{message}</p>
}

function SavedDeckEditor({ saved, leaderCode }: { saved: SavedDeck, leaderCode: string }) {
    const { search, state } = useLocation()
    const [searchParams] = useSearchParams()
    const { lang } = useCardsFilter()
    const { t } = useTranslation()
    // La langue du deck est celle de l'adresse : à l'ouverture, on l'y met, même sur une adresse tapée à la main.
    const [opened, setOpened] = useState(false)
    const { leader, isPending, error } = useLeaderCard(leaderCode, lang)

    if (!opened) {
        if (searchParams.get("lang") !== saved.languageCode) return <Navigate to={{ search: withLanguage(search, saved.languageCode) }} state={state} replace />
        setOpened(true)
    }
    if (!leader) return isPending ? loading : loadError(t(loadErrorKey(error, "decks.leaderError")))

    return <DeckEditor key={leader.code} leader={leader} existing={saved} />
}

function EditedDeck({ deckId }: { deckId: string }) {
    const { loaded, isError, error } = useSavedDeck(deckId)
    const { t } = useTranslation()

    if (!loaded) return isError ? loadError(t(loadErrorKey(error, "decks.deckError"))) : loading

    return <SavedDeckEditor {...loaded} />
}

export function DeckEditPage() {
    const { id } = useParams<{ id: string }>()
    const { t } = useTranslation()

    return (
        <div className="flex flex-col h-full">
            <PageHeader
                title={t("decks.editTitle")}
                actions={<Button asChild variant="link" className="px-0"><Link to={`/decks/${id}`}>{t("decks.backToDeck")}</Link></Button>}
            />
            <div className="flex-1 min-h-0">
                <EditedDeck key={id} deckId={id!} />
            </div>
        </div>
    )
}
