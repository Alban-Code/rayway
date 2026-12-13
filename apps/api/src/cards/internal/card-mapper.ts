import { DEFAULT_LANG } from "../../common/constants.js";
import { buildImageUrl } from "../../common/image-url.js";
import { pickByLang } from "../../common/lang/pick-by-lang.js";
import { CardListItemDto } from "../dto/card-response.dto.js";
import { CardWithRelations } from "./card-include.js";

export function mapCard(card: CardWithRelations, lang: string): CardListItemDto {
    // Une carte sans image ou sans texte dans la langue demandée est servie entièrement en anglais.
    const hasImage = card.variants.some((v) => v.images.some((i) => i.languageCode === lang));
    const resolvedLang = hasImage && card.translations.some((t) => t.languageCode === lang) ? lang : DEFAULT_LANG;
    const translation = pickByLang(card.translations, resolvedLang);

    return {
        code: card.code,
        name: translation?.name ?? '',
        category: card.category,
        colors: card.colors,
        cost: card.cost,
        power: card.power,
        counterAmount: card.counterAmount,
        life: card.life,
        attributes: card.attributes,
        rarity: card.rarity,
        types: card.types.map((ct) => ({
            code: ct.type.code,
            label: pickByLang(ct.type.translations, resolvedLang)?.label ?? '',
        })),
        effect: translation?.effect ?? null,
        triggerEffect: translation?.triggerEffect ?? null,
        variants: card.variants.flatMap((v) => {
            const image = pickByLang(v.images, lang);
            if (!image) return [];
            return [{
                variantCode: v.variantCode,
                variantType: v.variantType,
                isPromo: v.isPromo,
                isStarter: v.isStarter,
                imageUrl: buildImageUrl(image.storageKey),
                language: image.languageCode,
            }];
        }),
        setCode: card.set.code,
        language: resolvedLang,
    };
}