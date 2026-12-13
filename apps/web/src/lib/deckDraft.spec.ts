import type { CardListItemDto } from "@/api/cards";
import { ApiError } from "@/api/client";
import { buildDeckPayload, deckFieldsSchema, defaultDeckName, saveErrorMessage } from "./deckDraft";

// Seuls les champs lus pour fabriquer un deck.
function leader(overrides: Partial<CardListItemDto> = {}): CardListItemDto {
    return {
        name: "Monkey D. Luffy",
        language: "en",
        variants: [{ variantCode: "OP01-001", language: "en" }],
        ...overrides,
    } as CardListItemDto;
}

describe("defaultDeckName", () => {
    it("nomme le deck d'après son Leader", () => {
        expect(defaultDeckName("Roronoa Zoro")).toBe("Deck Roronoa Zoro");
    });
});

describe("buildDeckPayload", () => {
    it("décrit un deck avec son seul Leader, illustration principale et aucune carte", () => {
        const card = leader({
            variants: [
                { variantCode: "OP01-001", language: "fr" },
                { variantCode: "OP01-001_p1", language: "fr" },
            ] as CardListItemDto["variants"],
        });

        expect(buildDeckPayload(card, { name: "Mon deck", description: "Agressif" })).toEqual({
            name: "Mon deck",
            description: "Agressif",
            leader: { variantCode: "OP01-001", languageCode: "fr" },
            cards: [],
        });
    });

    it("enregistre en anglais un Leader dont l'illustration est en repli", () => {
        const card = leader({ language: "fr", variants: [{ variantCode: "OP01-001", language: "en" }] as CardListItemDto["variants"] });

        expect(buildDeckPayload(card, { name: "Deck", description: "" })?.leader).toEqual({ variantCode: "OP01-001", languageCode: "en" });
    });

    it("ne peut pas enregistrer un Leader sans illustration", () => {
        expect(buildDeckPayload(leader({ variants: [] }), { name: "Deck", description: "" })).toBeNull();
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

describe("saveErrorMessage", () => {
    it("reprend la raison donnée par l'API", () => {
        expect(saveErrorMessage(new ApiError(400, "Leader card must be a leader"))).toBe("Leader card must be a leader");
    });

    it("demande de se reconnecter quand la session a expiré", () => {
        expect(saveErrorMessage(new ApiError(401, "Unauthorized"))).toBe("Votre session a expiré. Reconnectez-vous dans un autre onglet, puis réessayez.");
    });

    it("ne montre pas le message brut d'une panne du serveur", () => {
        expect(saveErrorMessage(new ApiError(500, "Internal server error"))).toBe("Le serveur a rencontré une erreur. Réessayez dans un instant.");
    });

    it("signale un serveur injoignable", () => {
        expect(saveErrorMessage(new TypeError("Failed to fetch"))).toBe("Impossible de joindre le serveur. Vérifiez votre connexion, puis réessayez.");
    });
});
