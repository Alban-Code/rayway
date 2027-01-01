import { DEFAULT_LANG } from '../../common/constants.js';
import { buildImageUrl } from '../../common/image-url.js';
import { pickByLang } from '../../common/lang/pick-by-lang.js';
import { compareProductCodes } from '../../common/product-order.js';
import { CardListItemDto } from '../dto/card-response.dto.js';
import { CardWithRelations } from './card-include.js';

export function mapCard(
  card: CardWithRelations,
  lang: string,
  products: string[] = [],
): CardListItemDto {
  // Une carte sans image ou sans texte dans la langue demandée est servie entièrement en anglais.
  const hasImage = card.variants.some((v) =>
    v.images.some((i) => i.languageCode === lang),
  );
  const resolvedLang =
    hasImage && card.translations.some((t) => t.languageCode === lang)
      ? lang
      : DEFAULT_LANG;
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
    variants: byProduct(card.variants, lang, products).flatMap((v) => {
      const image = pickByLang(v.images, lang);
      if (!image) return [];
      return [
        {
          variantCode: v.variantCode,
          variantType: v.variantType,
          isPromo: v.isPromo,
          isStarter: v.isStarter,
          imageUrl: buildImageUrl(image.storageKey),
          language: image.languageCode,
        },
      ];
    }),
    setCode: card.set.code,
    block: card.block,
    banned: card.legalities.length > 0,
    bannedPairs: [
      ...card.banPairsAsA.map((p) => p.cardB),
      ...card.banPairsAsB.map((p) => p.cardA),
    ]
      .map((other) => ({
        code: other.code,
        name: pickByLang(other.translations, resolvedLang)?.name ?? '',
      }))
      .sort((a, b) => a.code.localeCompare(b.code)),
    language: resolvedLang,
  };
}

// Les illustrations du premier produit demandé passent devant ; le tri garde l'ordre entre elles.
function byProduct(
  variants: CardWithRelations['variants'],
  lang: string,
  products: string[],
): CardWithRelations['variants'] {
  if (!products.length) return variants;
  const wanted = [...products].sort(compareProductCodes);
  const rank = (variant: CardWithRelations['variants'][number]) => {
    const codes = pickByLang(variant.images, lang)?.products.map(
      (p) => p.product.code,
    );
    const index = wanted.findIndex((code) => codes?.includes(code));
    return index === -1 ? wanted.length : index;
  };
  return [...variants].sort((a, b) => rank(a) - rank(b));
}
