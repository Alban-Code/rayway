import { useTranslation } from "react-i18next"
import { loadErrorKey } from "@/lib/apiErrors"
import { Loading } from "@/components/layouts/Loading";
import { DeckCardGrid } from "@/components/decks/detail/DeckCardGrid";
import { DeckHeader } from "@/components/decks/detail/DeckHeader";
import { DeckStats } from "@/components/decks/detail/DeckStats";
import { useDeckDetail } from "@/lib/hooks/useDeckDetail";
import { idColorStyle } from "@/lib/idStyle";
import { Skeleton } from "@/components/ui/skeleton";
import { Outlet, useParams } from "react-router"

export function DeckDetailPage() {
    const { t } = useTranslation()

    const { id } = useParams<{ id: string }>();

    const { data, isPending, isError, error } = useDeckDetail(id!);

    if (isPending) return (<Loading className="deck-detail"><Skeleton className="h-60 w-full" /><div className="deck-detail__body"><Skeleton className="h-96" /><Skeleton className="h-96" /></div></Loading>);

    if (isError) return (<p role="alert" className="text-destructive text-center p-10">{t(loadErrorKey(error, "decks.deckError"))}</p>)

    return (
        <div className="deck-detail" style={idColorStyle(data.leader.colors)}>
            <DeckHeader deck={data} />
            <div className="deck-detail__body">
                <main className="deck-detail__main">
                    <DeckCardGrid cards={data.cards} />
                </main>
                <aside className="deck-detail__aside">
                    <DeckStats cards={data.cards} />
                </aside>
            </div>
            <Outlet />
        </div>
    )
}
