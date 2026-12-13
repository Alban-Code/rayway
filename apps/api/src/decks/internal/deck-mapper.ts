import { buildImageUrl } from "../../common/image-url.js";
import { pickByLang } from "../../common/lang/pick-by-lang.js";
import { DeckCardDto, DeckDetailDto, DeckListItemDto } from "../dto/deck-response.dto.js";
import { DeckDetailWithRelations, DeckWithRelations } from "./deck-include.js";

type DeckBaseInput = {
    id: string;
    name: string;
    description: string | null;
    isPublic: boolean;
    languageCode: string;
    leaderVariant: DeckWithRelations["leaderVariant"];
    leaderLanguageCode: string;
    cards: { quantity: number }[];
    createdAt: Date;
    updatedAt: Date;
};

function mapDeckBase(deck: DeckBaseInput) {
    return {
        id: deck.id,
        name: deck.name,
        description: deck.description,
        isPublic: deck.isPublic,
        languageCode: deck.languageCode,
        cardCount: deck.cards.reduce((acc, c) => acc + c.quantity, 0),
        leader: {
            code: deck.leaderVariant.card.code,
            name: pickByLang(deck.leaderVariant.card.translations, deck.leaderLanguageCode)?.name ?? "",
            imageUrl: buildImageUrl(pickByLang(deck.leaderVariant.images, deck.leaderLanguageCode)?.storageKey),
            colors: deck.leaderVariant.card.colors,
            languageCode: deck.leaderLanguageCode,
            variantCode: deck.leaderVariant.variantCode
        },
        createdAt: deck.createdAt,
        updatedAt: deck.updatedAt
    }
}

export function mapDeck(deck: DeckWithRelations): DeckListItemDto {
    return mapDeckBase(deck);
}

// Ce qui manque dans la langue d'une ligne est servi en anglais.
function mapDeckCard(line: DeckDetailWithRelations["cards"][number]): DeckCardDto {
    const translation = pickByLang(line.variant.card.translations, line.languageCode);
    const image = pickByLang(line.variant.images, line.languageCode);

    return {
        code: line.variant.card.code,
        languageCode: line.languageCode,
        quantity: line.quantity,
        name: translation?.name ?? "",
        variant: {
            variantCode: line.variant.variantCode,
            variantType: line.variant.variantType,
            isPromo: line.variant.isPromo,
            isStarter: line.variant.isStarter,
            imageUrl: buildImageUrl(image?.storageKey),
            language: image?.languageCode ?? line.languageCode,
        },
        attributes: line.variant.card.attributes,
        rarity: line.variant.card.rarity,
        types: line.variant.card.types.map((ct) => ({
            code: ct.type.code,
            label: pickByLang(ct.type.translations, line.languageCode)?.label ?? "",
        })),
        effect: translation?.effect ?? null,
        triggerEffect: translation?.triggerEffect ?? null,
        category: line.variant.card.category,
        colors: line.variant.card.colors,
        cost: line.variant.card.cost,
        counterAmount: line.variant.card.counterAmount,
        power: line.variant.card.power,
    };
}

export function mapDeckDetail(deck: DeckDetailWithRelations): DeckDetailDto {
    const base = mapDeckBase(deck);
    const t = pickByLang(deck.leaderVariant.card.translations, deck.leaderLanguageCode);
    return {
        ...base,
        leader: {
            ...base.leader,
            power: deck.leaderVariant.card.power,
            life: deck.leaderVariant.card.life,
            effect: t?.effect ?? null,
            types: deck.leaderVariant.card.types.map(ct => ({
                code: ct.type.code,
                label: pickByLang(ct.type.translations, deck.leaderLanguageCode)?.label ?? "",
            })),
            attributes: deck.leaderVariant.card.attributes
        },
        cards: deck.cards.map(mapDeckCard)
    }
}