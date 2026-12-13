import type { CardListItemDto, PaginatedCardsDto } from "@/api/cards"
import { CardThumb, type ThumbState } from "./CardThumb"

type CardGridProps = {
    cards: PaginatedCardsDto
    requestedLang: string
    onCardClick?: (card: CardListItemDto) => void
    thumbState?: (card: CardListItemDto) => ThumbState
}

export function CardGrid({ cards, requestedLang, onCardClick, thumbState }: CardGridProps) {
    return (
        <div className="grid grid-cols-6 min-[2560px]:grid-cols-8 gap-6">
            {cards.items.map((card) => <CardThumb key={card.code} card={card} requestedLang={requestedLang} onClick={onCardClick} {...thumbState?.(card)} />)}
        </div>
    )
}