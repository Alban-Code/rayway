import type { DeckCardDto } from "@/api/decks"
import { CardPile } from "@/components/decks/CardPile"
import { idColorStyle } from "@/lib/idStyle"
import { pileTile } from "@/lib/pileTile"
import { Link } from "react-router"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { DeckCardDetail } from "./DeckCardDetail"

type DeckCardTileProps = {
    card: DeckCardDto
}

export function DeckCardTile({ card }: DeckCardTileProps) {
    const { className, style } = pileTile(card.colors, card.variant.imageUrl)

    return (
        <HoverCard openDelay={300} closeDelay={100}>
            <HoverCardTrigger asChild>
                <Link
                    to={card.variant.variantCode}
                    className={className}
                    style={style}
                    title={card.name}
                >
                    <CardPile quantity={card.quantity} />
                </Link>
            </HoverCardTrigger>
            <HoverCardContent
                side="right"
                align="start"
                sideOffset={8}
                className="w-[min(22rem,90vw)] p-3 max-h-[80vh] overflow-y-auto"
                style={idColorStyle(card.colors)}
            >
                <DeckCardDetail card={card} />
            </HoverCardContent>
        </HoverCard>
    )
}
