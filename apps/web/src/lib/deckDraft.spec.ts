import type { CardListItemDto } from "@/api/cards";
import { ApiError } from "@/api/client";
import { buildDeckPayload, deckFieldsSchema, defaultDeckName, isSameDeck, saveErrorKey } from "./deckDraft";
import type { DeckLine } from "./deckEditing";

describe("defaultDeckName", () => {
    it("nomme le deck d'après son Leader", () => {
        expect(defaultDeckName("Roronoa Zoro")).toBe("Deck Roronoa Zoro");
    });
});

const luffy = { variantCode: "OP01-001", languageCode: "en" };

function line(variantCode: string, quantity: number): DeckLine {
    return { card: {} as CardListItemDto, variantCode, languageCode: "en", quantity };
}

describe("buildDeckPayload", () => {
    it("décrit le deck entier : nom, description, langue, Leader et cartes", () => {
        const payload = buildDeckPayload(luffy, { name: " Mon deck ", description: "Agressif " }, [line("OP01-016", 4), line("OP01-025", 1)], "fr");

        expect(payload).toEqual({
            name: "Mon deck",
            description: "Agressif",
            languageCode: "fr",
            leader: luffy,
            cards: [
                { variantCode: "OP01-016", languageCode: "en", quantity: 4 },
                { variantCode: "OP01-025", languageCode: "en", quantity: 1 },
            ],
        });
    });
});

describe("isSameDeck", () => {
    const fields = { name: "Deck", description: "" };
    const saved = buildDeckPayload(luffy, fields, [line("OP01-016", 2), line("OP01-025", 1)], "en");

    it("ignore l'ordre des cartes et les espaces autour de la saisie", () => {
        const current = buildDeckPayload(luffy, { name: "Deck ", description: " " }, [line("OP01-025", 1), line("OP01-016", 2)], "en");

        expect(isSameDeck(saved, current)).toBe(true);
    });

    // La langue d'une ligne découle de celle du deck et des images disponibles : personne ne la choisit.
    it("ignore la langue des lignes et du Leader", () => {
        const current = buildDeckPayload({ ...luffy, languageCode: "fr" }, fields, [{ ...line("OP01-016", 2), languageCode: "fr" }, line("OP01-025", 1)], "en");

        expect(isSameDeck(saved, current)).toBe(true);
    });

    it("voit un changement de la langue du deck, même sans carte en plus ou en moins", () => {
        expect(isSameDeck(saved, buildDeckPayload(luffy, fields, [line("OP01-016", 2), line("OP01-025", 1)], "fr"))).toBe(false);
    });

    it("voit un exemplaire de plus, un renommage ou une description", () => {
        expect(isSameDeck(saved, buildDeckPayload(luffy, fields, [line("OP01-016", 3), line("OP01-025", 1)], "en"))).toBe(false);
        expect(isSameDeck(saved, buildDeckPayload(luffy, { ...fields, name: "Autre" }, [line("OP01-016", 2), line("OP01-025", 1)], "en"))).toBe(false);
        expect(isSameDeck(saved, buildDeckPayload(luffy, { ...fields, description: "Contrôle" }, [line("OP01-016", 2), line("OP01-025", 1)], "en"))).toBe(false);
    });
});

describe("deckFieldsSchema", () => {
    it("retire les espaces autour du nom et de la description", () => {
        expect(deckFieldsSchema.parse({ name: "  Mon deck  ", description: "  " })).toEqual({ name: "Mon deck", description: "" });
    });

    it("refuse un nom vide", () => {
        expect(deckFieldsSchema.safeParse({ name: "   ", description: "" }).success).toBe(false);
    });
});

describe("saveErrorKey", () => {
    it("traduit la raison que l'API désigne par son code", () => {
        const error = new ApiError(400, "Cannot have a deck with more than 50 cards", { code: "DECK_TOO_LARGE" });
        expect(saveErrorKey(error)).toBe("errors.deck.DECK_TOO_LARGE");
    });

    it("reste générique pour un refus sans code connu, sans montrer le message du serveur", () => {
        expect(saveErrorKey(new ApiError(400, "name should not be empty"))).toBe("errors.requestRefused");
        expect(saveErrorKey(new ApiError(400, "?", { code: "NEW_CODE" }))).toBe("errors.requestRefused");
    });

    it("demande de se reconnecter quand la session a expiré", () => {
        expect(saveErrorKey(new ApiError(401, "Unauthorized"))).toBe("errors.sessionExpired");
    });

    it("annonce un trop grand nombre de requêtes", () => {
        expect(saveErrorKey(new ApiError(429, "ThrottlerException: Too Many Requests"))).toBe("errors.tooManyRequests")
    })

    it("ne montre pas le message brut d'une panne du serveur", () => {
        expect(saveErrorKey(new ApiError(500, "Internal server error"))).toBe("errors.server");
    });

    it("signale un serveur injoignable", () => {
        expect(saveErrorKey(new TypeError("Failed to fetch"))).toBe("errors.network");
    });
});
