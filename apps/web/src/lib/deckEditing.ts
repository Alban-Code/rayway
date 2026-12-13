import type { CardListItemDto } from "@/api/cards";

// Une ligne du deck : une illustration d'une carte et son nombre d'exemplaires.
export type DeckLine = {
    card: CardListItemDto
    variantCode: string
    languageCode: string
    quantity: number
}

export const MAX_COPIES = 4
export const DECK_SIZE = 50

export function deckSize(lines: DeckLine[]) {
    return lines.reduce((total, line) => total + line.quantity, 0)
}

// Exemplaires d'une carte, illustrations confondues.
export function copiesOf(lines: DeckLine[], cardCode: string) {
    return deckSize(lines.filter((line) => line.card.code === cardCode))
}

export function canAddCard(lines: DeckLine[], card: CardListItemDto) {
    return card.variants.length > 0 && copiesOf(lines, card.code) < MAX_COPIES && deckSize(lines) < DECK_SIZE
}

export function addCard(lines: DeckLine[], card: CardListItemDto): DeckLine[] {
    // La première illustration est la normale ; sa langue vaut « en » quand elle est en repli.
    const variant = card.variants[0]
    if (!canAddCard(lines, card)) return lines

    if (!lines.some((line) => line.variantCode === variant.variantCode)) {
        return [...lines, { card, variantCode: variant.variantCode, languageCode: variant.language, quantity: 1 }]
    }
    return lines.map((line) => line.variantCode === variant.variantCode ? { ...line, quantity: line.quantity + 1 } : line)
}

export function removeCard(lines: DeckLine[], variantCode: string): DeckLine[] {
    return lines.flatMap((line) => {
        if (line.variantCode !== variantCode) return [line]
        return line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : []
    })
}

export function sortedLines(lines: DeckLine[]) {
    return [...lines].sort((a, b) => (a.card.cost ?? Infinity) - (b.card.cost ?? Infinity) || a.card.name.localeCompare(b.card.name))
}

export function isDeckComplete(lines: DeckLine[]) {
    return deckSize(lines) === DECK_SIZE
}
