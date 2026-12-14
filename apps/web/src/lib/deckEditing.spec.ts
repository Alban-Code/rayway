import type { CardListItemDto } from "@/api/cards";
import { addCard, addCopy, canAddCard, changeIllustration, convertIllustration, convertLines, copiesOf, deckSize, isDeckComplete, leaderChange, lineImageUrl, mainIllustration, removeCard, sortedLines, toStatsCards, type DeckLine } from "./deckEditing";
import { categoryCounts, costHistogram, counterHistogram } from "./deckGrouping";

// Seuls les champs lus pour construire un deck.
function card(code: string, overrides: Partial<CardListItemDto> = {}): CardListItemDto {
    return {
        code,
        name: code,
        cost: 1,
        variants: [{ variantCode: code, language: "en" }],
        ...overrides,
    } as CardListItemDto;
}

describe("mainIllustration", () => {
    it("retient l'illustration normale, dans la langue où elle est servie", () => {
        const luffy = card("OP01-001", { language: "fr", variants: [{ variantCode: "OP01-001", language: "en" }, { variantCode: "OP01-001_p1", language: "fr" }] as CardListItemDto["variants"] });

        expect(mainIllustration(luffy)).toEqual({ variantCode: "OP01-001", languageCode: "en" });
    });

    it("ne retient rien d'une carte sans illustration", () => {
        expect(mainIllustration(card("OP01-001", { variants: [] }))).toBeNull();
    });
});

describe("addCard", () => {
    it("ajoute un exemplaire de l'illustration principale, dans la langue où elle est servie", () => {
        const nami = card("OP01-016", { variants: [{ variantCode: "OP01-016", language: "fr" }, { variantCode: "OP01-016_p1", language: "fr" }] as CardListItemDto["variants"] });

        const once = addCard([], nami);
        const twice = addCard(once, nami);

        expect(once).toEqual([{ card: nami, variantCode: "OP01-016", languageCode: "fr", quantity: 1 }]);
        expect(twice).toEqual([{ card: nami, variantCode: "OP01-016", languageCode: "fr", quantity: 2 }]);
    });
});

// Ajoute `times` fois la même carte.
function add(lines: DeckLine[], added: CardListItemDto, times: number) {
    for (let i = 0; i < times; i++) lines = addCard(lines, added);
    return lines;
}

// Un deck de `size` cartes, toutes différentes les unes des autres par paquets de 4.
function deckOf(size: number) {
    let lines: DeckLine[] = [];
    for (let i = 0; i * 4 < size; i++) lines = add(lines, card(`FILL-${i}`), Math.min(4, size - i * 4));
    return lines;
}

describe("limite de 4 exemplaires", () => {
    it("refuse un 5e exemplaire", () => {
        const four = add([], card("OP01-016"), 4);

        expect(canAddCard(four, card("OP01-016"))).toBe(false);
        expect(addCard(four, card("OP01-016"))).toEqual(four);
    });

    it("compte ensemble toutes les illustrations d'une carte", () => {
        const parallel = card("OP01-016", { variants: [{ variantCode: "OP01-016_p1", language: "en" }] as CardListItemDto["variants"] });
        const mixed = add(add([], card("OP01-016"), 2), parallel, 2);

        expect(copiesOf(mixed, "OP01-016")).toBe(4);
        expect(canAddCard(mixed, card("OP01-016"))).toBe(false);
    });
});

describe("limite de 50 cartes", () => {
    it("accepte la 50e carte et refuse la 51e", () => {
        const almost = deckOf(49);
        expect(canAddCard(almost, card("OP01-016"))).toBe(true);

        const full = addCard(almost, card("OP01-016"));
        expect(deckSize(full)).toBe(50);
        expect(addCard(full, card("OP01-025"))).toEqual(full);
    });

    it("ne peut pas ajouter une carte sans illustration", () => {
        expect(canAddCard([], card("OP01-016", { variants: [] }))).toBe(false);
    });
});

describe("changeIllustration", () => {
    const nami = card("OP01-016", { variants: [{ variantCode: "OP01-016", language: "fr" }, { variantCode: "OP01-016_p1", language: "en" }] as CardListItemDto["variants"] });

    it("passe un exemplaire sur une autre illustration, dans la langue où elle est servie", () => {
        const mixed = changeIllustration(add([], nami, 3), "OP01-016", "OP01-016_p1");

        expect(mixed).toEqual([
            { card: nami, variantCode: "OP01-016", languageCode: "fr", quantity: 2 },
            { card: nami, variantCode: "OP01-016_p1", languageCode: "en", quantity: 1 },
        ]);
    });

    it("déplace tous les exemplaires demandés et les réunit avec ceux de l'illustration choisie", () => {
        const mixed = changeIllustration(add([], nami, 3), "OP01-016", "OP01-016_p1");

        const all = changeIllustration(mixed, "OP01-016", "OP01-016_p1", 2);

        expect(all).toEqual([{ card: nami, variantCode: "OP01-016_p1", languageCode: "en", quantity: 3 }]);
    });

    it("garde la limite de 4 toutes illustrations confondues", () => {
        const mixed = changeIllustration(add([], nami, 4), "OP01-016", "OP01-016_p1", 2);

        expect(copiesOf(mixed, "OP01-016")).toBe(4);
        expect(canAddCard(mixed, nami)).toBe(false);
    });

    it("ne change rien vers une illustration que la carte n'a pas", () => {
        const lines = add([], nami, 2);

        expect(changeIllustration(lines, "OP01-016", "OP01-025")).toEqual(lines);
        expect(changeIllustration(lines, "OP01-016", "OP01-016")).toEqual(lines);
    });
});

describe("removeCard", () => {
    it("retire un exemplaire, puis la ligne avec le dernier", () => {
        const two = add(add([], card("OP01-016"), 2), card("OP01-025"), 1);

        const one = removeCard(two, "OP01-016");
        expect(copiesOf(one, "OP01-016")).toBe(1);

        expect(removeCard(one, "OP01-016").map((line) => line.variantCode)).toEqual(["OP01-025"]);
    });
});

describe("sortedLines", () => {
    it("range les cartes par coût puis par nom", () => {
        const lines = [card("C", { cost: 5, name: "Zoro" }), card("B", { cost: 2, name: "Usopp" }), card("A", { cost: 2, name: "Nami" })]
            .reduce(addCard, [] as DeckLine[]);

        expect(sortedLines(lines).map((line) => line.card.name)).toEqual(["Nami", "Usopp", "Zoro"]);
    });
});

describe("isDeckComplete", () => {
    it("distingue le deck en construction du deck complet", () => {
        expect(isDeckComplete(deckOf(49))).toBe(false);
        expect(isDeckComplete(deckOf(50))).toBe(true);
    });
});

describe("toStatsCards", () => {
    it("alimente les statistiques avec les cartes du deck, à chaque ajout et retrait", () => {
        const zoro = card("OP01-001", { category: "Character", cost: 3, counterAmount: null });
        const guard = card("OP01-029", { category: "Event", cost: 1, counterAmount: 2000 });
        const lines = add(add([], zoro, 2), guard, 1);

        expect(categoryCounts(toStatsCards(lines))).toEqual({ Character: 2, Event: 1, Stage: 0 });
        expect(costHistogram(toStatsCards(lines))[3].count).toBe(2);
        expect(counterHistogram(toStatsCards(lines)).map((bucket) => bucket.count)).toEqual([2, 0, 1]);

        expect(categoryCounts(toStatsCards(removeCard(lines, "OP01-029")))).toEqual({ Character: 2, Event: 0, Stage: 0 });
    });
});

describe("leaderChange", () => {
    const luffy = card("ST01-001", { variants: [{ variantCode: "ST01-001", language: "fr" }] as CardListItemDto["variants"] });

    it("repart d'un deck vide, mené par le nouveau Leader", () => {
        const change = leaderChange("OP01-001", add([], card("OP01-016"), 2), luffy);

        expect(change).toMatchObject({ leader: { variantCode: "ST01-001", languageCode: "fr" }, lines: [] });
    });

    it("demande une confirmation seulement si le deck contient des cartes", () => {
        expect(leaderChange("OP01-001", add([], card("OP01-016"), 1), luffy)?.needsConfirmation).toBe(true);
        expect(leaderChange("OP01-001", [], luffy)?.needsConfirmation).toBe(false);
    });

    it("ne change rien quand on choisit le Leader déjà en place", () => {
        expect(leaderChange("ST01-001", add([], card("OP01-016"), 1), luffy)).toBeNull();
    });

    it("refuse un Leader sans illustration", () => {
        expect(leaderChange("OP01-001", [], card("ST01-001", { variants: [] }))).toBeNull();
    });
});

describe("lineImageUrl", () => {
    it("montre l'image de l'illustration de la ligne, pas celle de l'illustration normale", () => {
        const luffy = card("OP01-001", { variants: [{ variantCode: "OP01-001", language: "en", imageUrl: "normale.png" }, { variantCode: "OP01-001_p1", language: "en", imageUrl: "parallele.png" }] as CardListItemDto["variants"] });

        expect(lineImageUrl({ card: luffy, variantCode: "OP01-001_p1", languageCode: "en", quantity: 1 })).toBe("parallele.png");
    });
});

// La carte telle que l'API la sert dans la nouvelle langue : chaque illustration dit la langue de son image.
function served(code: string, variants: [string, string][]) {
    return card(code, { variants: variants.map(([variantCode, language]) => ({ variantCode, language })) as CardListItemDto["variants"] });
}

describe("changement de langue", () => {
    const nami = served("OP01-016", [["OP01-016", "en"], ["OP01-016_p1", "en"]]);
    const zoro = served("OP01-025", [["OP01-025", "en"]]);
    const lines = add(add([], nami, 3), zoro, 1);
    const inFrench = new Map([
        ["OP01-016", served("OP01-016", [["OP01-016", "fr"], ["OP01-016_p1", "en"]])],
        ["OP01-025", served("OP01-025", [["OP01-025", "en"]])],
    ]);

    it("passe dans la nouvelle langue les cartes qui y existent, les autres restent en anglais", () => {
        const converted = convertLines(lines, inFrench);

        expect(converted.map((line) => [line.variantCode, line.languageCode, line.quantity])).toEqual([["OP01-016", "fr", 3], ["OP01-025", "en", 1]]);
        expect(converted[0].card).toBe(inFrench.get("OP01-016"));
    });

    it("convertit illustration par illustration", () => {
        const parallel = served("OP01-016", [["OP01-016_p1", "en"]]);

        const converted = convertLines(add(lines, parallel, 1), inFrench);

        expect(converted.map((line) => [line.variantCode, line.languageCode])).toEqual([["OP01-016", "fr"], ["OP01-025", "en"], ["OP01-016_p1", "en"]]);
    });

    it("revient à l'anglais quand on repasse le deck en anglais", () => {
        const inEnglish = new Map([["OP01-016", nami], ["OP01-025", zoro]]);

        expect(convertLines(convertLines(lines, inFrench), inEnglish)).toEqual(lines);
    });

    it("convertit aussi le Leader", () => {
        const luffy = served("OP01-001", [["OP01-001", "fr"]]);

        expect(convertIllustration({ variantCode: "OP01-001", languageCode: "en" }, luffy)).toEqual({ variantCode: "OP01-001", languageCode: "fr" });
    });

    it("laisse telle quelle une carte pas encore reçue dans la nouvelle langue", () => {
        expect(convertLines(lines, new Map())).toEqual(lines);
    });
});

describe("addCopy", () => {
    const nami = card("OP01-016", { variants: [{ variantCode: "OP01-016", language: "en" }, { variantCode: "OP01-016_p1", language: "en" }] as CardListItemDto["variants"] });

    it("ajoute un exemplaire dans l'illustration de la ligne, pas dans la normale", () => {
        const lines: DeckLine[] = [{ card: nami, variantCode: "OP01-016_p1", languageCode: "en", quantity: 1 }];

        expect(addCopy(lines, "OP01-016_p1")).toEqual([{ ...lines[0], quantity: 2 }]);
    });

    it("ne dépasse pas 4 exemplaires d'une carte, illustrations confondues", () => {
        const lines: DeckLine[] = [
            { card: nami, variantCode: "OP01-016", languageCode: "en", quantity: 3 },
            { card: nami, variantCode: "OP01-016_p1", languageCode: "en", quantity: 1 },
        ];

        expect(addCopy(lines, "OP01-016_p1")).toEqual(lines);
    });
});
