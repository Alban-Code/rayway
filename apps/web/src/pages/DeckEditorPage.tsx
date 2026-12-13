import { DeckForm } from "@/components/decks/editor/DeckForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCardDetail } from "@/lib/hooks/useCardDetail";
import { useCardsFilter } from "@/lib/hooks/useCardsFilter";
import { idColorStyle } from "@/lib/idStyle";
import { Link, Navigate, useLocation, useParams } from "react-router";

export function DeckEditorPage() {
    const { leaderCode } = useParams<{ leaderCode: string }>()
    const { search } = useLocation()
    const { lang } = useCardsFilter()
    const { data: leader, isPending } = useCardDetail(leaderCode!, lang)

    const leaderPickerLocation = { pathname: "/decks/new", search }

    function renderContent() {
        if (isPending) return <Skeleton className="h-96 w-full max-w-3xl" aria-busy="true" />
        // L'erreur ne compte que sans Leader : un rechargement raté ne doit pas effacer la saisie.
        if (!leader) return <p role="alert" className="text-destructive">Impossible de charger ce Leader.</p>
        if (leader.category !== "Leader") return <Navigate to={leaderPickerLocation} replace />

        const imageUrl = leader.variants[0]?.imageUrl
        return (
            <div className="flex items-start gap-8 max-w-3xl" style={idColorStyle(leader.colors)}>
                <div className="w-64 shrink-0">
                    {imageUrl && <img src={imageUrl} alt="" className="w-full" />}
                    <p className="mt-2 font-medium">Leader : {leader.name}</p>
                </div>
                <DeckForm key={leader.code} leader={leader} />
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            <header className="shrink-0 flex items-center justify-between px-7 pt-5 pb-3 border-b border-border">
                <h1 className="text-3xl">Nouveau deck</h1>
                <Button asChild variant="link"><Link to={leaderPickerLocation}>Retour aux Leaders</Link></Button>
            </header>
            <div className="flex-1 overflow-auto p-6">
                {renderContent()}
            </div>
        </div>
    )
}
