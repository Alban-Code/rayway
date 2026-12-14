import type { CardListItemDto, PaginatedCardsDto } from "@/api/cards"
import { cn } from "@/lib/utils"
import { CardThumb, type ThumbState } from "./CardThumb"
import { CARD_GRID } from "@/lib/cardGrid"

type CardGridProps = {
    cards: PaginatedCardsDto
    requestedLang: string
    onCardClick?: (card: CardListItemDto) => void
    thumbState?: (card: CardListItemDto) => ThumbState
    // Remplace le nombre de colonnes quand la grille a moins de place que sur la page Cards.
    className?: string
    readingPreview?: boolean
}

export function CardGrid({ cards, requestedLang, onCardClick, thumbState, className, readingPreview }: CardGridProps) {
    return (
        <div className={cn(CARD_GRID, className)}>
            {cards.items.map((card) => <CardThumb key={card.code} card={card} requestedLang={requestedLang} onClick={onCardClick} readingPreview={readingPreview} {...thumbState?.(card)} />)}
        </div>
    )
}