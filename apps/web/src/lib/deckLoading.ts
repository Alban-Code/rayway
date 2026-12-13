import type { CardListItemDto } from "@/api/cards";
import type { DeckDetailDto } from "@/api/decks";
import type { DeckLine } from "@/lib/deckEditing";
import type { SavedDeck } from "@/lib/editorHistory";

// Les cartes du catalogue nécessaires pour rouvrir le deck.
export function cardCodesOf(deck: DeckDetailDto) {
    return [...new Set(deck.cards.map((line) => line.code))]
}

// Un deck enregistré, tel que l'éditeur le reprend.
export function savedDeckFrom(deck: DeckDetailDto, cards: CardListItemDto[]): SavedDeck {
    const byCode = new Map(cards.map((card) => [card.code, card]))

    // L'éditeur désigne une ligne par son illustration : l'API en accepte une par langue, il les réunit.
    const lines = new Map<string, DeckLine>()
    for (const { code, variant: { variantCode }, languageCode, quantity } of deck.cards) {
        const line = lines.get(variantCode)
        if (line) line.quantity += quantity
        else lines.set(variantCode, { card: byCode.get(code)!, variantCode, languageCode, quantity })
    }

    return {
        deckId: deck.id,
        fields: { name: deck.name, description: deck.description ?? "" },
        languageCode: deck.languageCode,
        leader: { variantCode: deck.leader.variantCode, languageCode: deck.leader.languageCode },
        lines: [...lines.values()],
    }
}
