import { DeckEditor } from "@/components/decks/editor/DeckEditor";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { leaderPickerSearch, type EditorHistoryState } from "@/lib/editorHistory";
import { useCardDetail } from "@/lib/hooks/useCardDetail";
import { useCardsFilter } from "@/lib/hooks/useCardsFilter";
import { useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router";

export function DeckEditorPage() {
    const { leaderCode } = useParams<{ leaderCode: string }>()
    const { search, state } = useLocation()
    const { lang } = useCardsFilter()
    const { data, isPending } = useCardDetail(leaderCode!, lang)
    // Un changement de langue qui échoue ne renvoie aucune donnée : l'éditeur garde le dernier Leader reçu.
    const [lastLeader, setLastLeader] = useState(data)
    if (data && data !== lastLeader) setLastLeader(data)
    const leader = data ?? (lastLeader?.code === leaderCode ? lastLeader : undefined)

    const pickerSearch = (state as EditorHistoryState | null)?.pickerSearch
    const leaderPickerLocation = { pathname: "/decks/new", search: leaderPickerSearch(pickerSearch, search) }

    function renderContent() {
        if (isPending && !leader) return <Skeleton className="m-6 h-96" aria-busy="true" />
        // L'erreur ne compte que sans Leader : un rechargement raté ne doit pas effacer la saisie.
        if (!leader) return <p role="alert" className="p-6 text-destructive">Impossible de charger ce Leader.</p>
        if (leader.category !== "Leader") return <Navigate to={leaderPickerLocation} replace />

        return <DeckEditor key={leader.code} leader={leader} />
    }

    return (
        <div className="flex flex-col h-full">
            <header className="shrink-0 flex items-center justify-between px-7 pt-5 pb-3 border-b border-border">
                <h1 className="text-3xl">Nouveau deck</h1>
                <Button asChild variant="link"><Link to={leaderPickerLocation}>Retour aux Leaders</Link></Button>
            </header>
            <div className="flex-1 min-h-0">
                {renderContent()}
            </div>
        </div>
    )
}
