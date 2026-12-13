import type { CardListItemDto } from "@/api/cards"

// Langues réellement affichées pour une carte : ses textes et son illustration principale.
export function shownLanguages(card: CardListItemDto) {
    return [card.language, card.variants[0]?.language]
}
