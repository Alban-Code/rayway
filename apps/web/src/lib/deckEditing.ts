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

// L'illustration demandée, ou à défaut la première ; sa langue vaut « en » quand elle est en repli.
export function chosenIllustration(card: CardListItemDto, variantCode?: string) {
    const variant = card.variants.find((v) => v.variantCode === variantCode) ?? card.variants[0]
    return variant ? { variantCode: variant.variantCode, languageCode: variant.language } : null
}

// La première illustration : la normale, ou celle de l'extension filtrée au catalogue.
export function mainIllustration(card: CardListItemDto) {
    return chosenIllustration(card)
}

export function addCard(lines: DeckLine[], card: CardListItemDto): DeckLine[] {
    const variant = mainIllustration(card)
    if (!variant || !canAddCard(lines, card)) return lines

    if (!lines.some((line) => line.variantCode === variant.variantCode)) {
        return [...lines, { card, ...variant, quantity: 1 }]
    }
    return lines.map((line) => line.variantCode === variant.variantCode ? { ...line, quantity: line.quantity + 1 } : line)
}

// Ce que donne le choix de `card` comme Leader, ou null s'il n'y a rien à changer.
// Le deck repart de zéro : les couleurs autorisées ne sont plus les mêmes.
export function leaderChange(currentCode: string, lines: DeckLine[], card: CardListItemDto) {
    const leader = mainIllustration(card)
    if (!leader || card.code === currentCode) return null
    const emptied: DeckLine[] = []
    return { leader, lines: emptied, needsConfirmation: lines.length > 0 }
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

// Un exemplaire de plus dans l'illustration de la ligne, et non dans la normale comme addCard.
export function addCopy(lines: DeckLine[], variantCode: string): DeckLine[] {
    return lines.map((line) => line.variantCode === variantCode && canAddCard(lines, line.card) ? { ...line, quantity: line.quantity + 1 } : line)
}

export function removeCard(lines: DeckLine[], variantCode: string): DeckLine[] {
    return lines.flatMap((line) => {
        if (line.variantCode !== variantCode) return [line]
        return line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : []
    })
}

// Passe des exemplaires d'une illustration à une autre de la même carte : la taille du deck ne change pas.
export function changeIllustration(lines: DeckLine[], fromVariantCode: string, toVariantCode: string, count = 1): DeckLine[] {
    const source = lines.find((line) => line.variantCode === fromVariantCode)
    const variant = source?.card.variants.find((v) => v.variantCode === toVariantCode)
    if (!source || !variant || fromVariantCode === toVariantCode) return lines

    const moved = Math.min(count, source.quantity)
    const target = lines.find((line) => line.variantCode === toVariantCode)
    const added = target
        ? { ...target, quantity: target.quantity + moved }
        : { card: source.card, variantCode: toVariantCode, languageCode: variant.language, quantity: moved }

    const changed = lines.flatMap((line) => {
        if (line === target) return [added]
        if (line !== source) return [line]
        return line.quantity > moved ? [{ ...line, quantity: line.quantity - moved }] : []
    })
    return target ? changed : [...changed, added]
}

export function sortedLines(lines: DeckLine[]) {
    return [...lines].sort((a, b) => (a.card.cost ?? Infinity) - (b.card.cost ?? Infinity) || a.card.name.localeCompare(b.card.name))
}

// L'image de l'illustration choisie sur la ligne, quand elle en a une.
export function lineImageUrl({ card, variantCode }: DeckLine) {
    return card.variants.find((variant) => variant.variantCode === variantCode)?.imageUrl ?? null
}

export function isDeckComplete(lines: DeckLine[]) {
    return deckSize(lines) === DECK_SIZE
}

export function toStatsCards(lines: DeckLine[]): StatsCard[] {
    return lines.map(({ card: { category, cost, counterAmount }, quantity }) => ({ category, cost, counterAmount, quantity }))
}
