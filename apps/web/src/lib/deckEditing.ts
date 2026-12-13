import type { CardListItemDto } from "@/api/cards";
import type { StatsCard } from "@/lib/deckGrouping";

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

// La première illustration est la normale ; sa langue vaut « en » quand elle est en repli.
export function mainIllustration(card: CardListItemDto) {
    const variant = card.variants[0]
    return variant ? { variantCode: variant.variantCode, languageCode: variant.language } : null
}

export function addCard(lines: DeckLine[], card: CardListItemDto): DeckLine[] {
    const variant = mainIllustration(card)
    if (!variant || !canAddCard(lines, card)) return lines

    if (!lines.some((line) => line.variantCode === variant.variantCode)) {
        return [...lines, { card, ...variant, quantity: 1 }]
    }
    return lines.map((line) => line.variantCode === variant.variantCode ? { ...line, quantity: line.quantity + 1 } : line)
}

// `card` est la carte telle qu'elle est servie dans la nouvelle langue : l'illustration prend celle de son image, l'anglais en repli.
export function convertIllustration<T extends { variantCode: string, languageCode: string }>(illustration: T, card: CardListItemDto | undefined): T {
    const variant = card?.variants.find((v) => v.variantCode === illustration.variantCode)
    return variant ? { ...illustration, languageCode: variant.language } : illustration
}

// Les cartes du deck dans la nouvelle langue ; `cards` les donne par code.
export function convertLines(lines: DeckLine[], cards: ReadonlyMap<string, CardListItemDto>): DeckLine[] {
    return lines.map((line) => {
        const card = cards.get(line.card.code)
        return card ? { ...convertIllustration(line, card), card } : line
    })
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

export function toStatsCards(lines: DeckLine[]): StatsCard[] {
    return lines.map(({ card: { category, cost, counterAmount }, quantity }) => ({ category, cost, counterAmount, quantity }))
}
