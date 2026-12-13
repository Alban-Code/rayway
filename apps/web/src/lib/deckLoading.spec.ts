import type { CardListItemDto } from "@/api/cards";
import type { DeckCardDto, DeckDetailDto } from "@/api/decks";
import { cardCodesOf, savedDeckFrom } from "./deckLoading";

function card(code: string): CardListItemDto {
    return { code } as CardListItemDto;
}

function deckCard(code: string, variantCode: string, quantity: number, languageCode = "en"): DeckCardDto {
    return { code, languageCode, quantity, variant: { variantCode } } as DeckCardDto;
}

function deck(overrides: Partial<DeckDetailDto> = {}): DeckDetailDto {
    return {
        id: "deck-1",
        name: "Zoro agressif",
        description: "Attaque tôt",
        languageCode: "fr",
        leader: { code: "OP01-001", variantCode: "OP01-001_p1", languageCode: "fr" },
        cards: [],
        ...overrides,
    } as DeckDetailDto;
}

describe("savedDeckFrom", () => {
    it("reprend le nom, la description et l'illustration du Leader", () => {
        const saved = savedDeckFrom(deck(), []);

        expect(saved.deckId).toBe("deck-1");
        expect(saved.languageCode).toBe("fr");
        expect(saved.fields).toEqual({ name: "Zoro agressif", description: "Attaque tôt" });
        expect(saved.leader).toEqual({ variantCode: "OP01-001_p1", languageCode: "fr" });
    });

    it("donne une description vide à un deck qui n'en a pas", () => {
        expect(savedDeckFrom(deck({ description: null }), []).fields.description).toBe("");
    });

    it("reprend chaque illustration avec sa langue, son nombre d'exemplaires et sa carte", () => {
        const nami = card("OP01-016");
        const zoro = card("OP01-025");

        const saved = savedDeckFrom(deck({ cards: [deckCard("OP01-016", "OP01-016_p1", 3, "fr"), deckCard("OP01-025", "OP01-025", 1)] }), [zoro, nami]);

        expect(saved.lines).toEqual([
            { card: nami, variantCode: "OP01-016_p1", languageCode: "fr", quantity: 3 },
            { card: zoro, variantCode: "OP01-025", languageCode: "en", quantity: 1 },
        ]);
    });

    // L'éditeur désigne une ligne par son illustration.
    it("réunit une illustration enregistrée dans deux langues", () => {
        const nami = card("OP01-016");

        const saved = savedDeckFrom(deck({ cards: [deckCard("OP01-016", "OP01-016", 2, "fr"), deckCard("OP01-016", "OP01-016", 1, "en")] }), [nami]);

        expect(saved.lines).toEqual([{ card: nami, variantCode: "OP01-016", languageCode: "fr", quantity: 3 }]);
    });
});

describe("cardCodesOf", () => {
    it("liste chaque carte une fois, même avec plusieurs illustrations", () => {
        const cards = [deckCard("OP01-016", "OP01-016", 2), deckCard("OP01-016", "OP01-016_p1", 1), deckCard("OP01-025", "OP01-025", 4)];

        expect(cardCodesOf(deck({ cards }))).toEqual(["OP01-016", "OP01-025"]);
    });
});
