import type { CardListItemDto } from '@/api/cards'
import type { DeckDetailDto, DeckListItemDto } from '@/api/decks'

export const leader: CardListItemDto = {
    code: 'OP01-001', name: 'Roronoa Zoro', category: 'Leader', colors: ['Red'], cost: null, counterAmount: null,
    power: 5000, life: 5, attributes: ['Slash'], rarity: 'L', types: [], effect: null, triggerEffect: null,
    variants: [{ variantCode: 'OP01-001', variantType: 'Regular', isPromo: false, isStarter: false, imageUrl: null, language: 'en' }],
    setCode: 'OP01', language: 'en', block: 1, banned: false, bannedPairs: [],
}

export const nami: CardListItemDto = {
    ...leader, code: 'OP01-016', name: 'Nami', category: 'Character', cost: 1, life: null, rarity: 'R',
    variants: [{ variantCode: 'OP01-016', variantType: 'Regular', isPromo: false, isStarter: false, imageUrl: null, language: 'en' }],
}

export const listedDeck: DeckListItemDto = {
    id: 'deck-1', name: 'Zoro rouge', description: null, languageCode: 'en', isPublic: false, cardCount: 0,
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    leader: { code: leader.code, variantCode: 'OP01-001', name: leader.name, languageCode: 'en', imageUrl: null, colors: ['Red'] },
}

export const deckList = (items: DeckListItemDto[]) => ({ items, total: items.length, page: 1, limit: 20 })

export const savedDeck: DeckDetailDto = {
    ...listedDeck,
    leader: { ...listedDeck.leader, attributes: ['Slash'], types: [], effect: null, power: 5000, life: 5 },
    cards: [],
}
