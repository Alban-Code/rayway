import { DEFAULT_LANG } from '../../common/constants.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CardQueryDto } from '../dto/card-query.dto.js';
import { standardBlocks } from './standard-blocks.js';

const hasImageIn = (languageCode: string): Prisma.CardWhereInput => ({
  variants: { some: { images: { some: { languageCode } } } },
});

// Cartes servies dans `lang` ; les autres sont servies en anglais (même règle que `mapCard`).
const servedIn = (lang: string): Prisma.CardWhereInput => ({
  AND: [hasImageIn(lang), { translations: { some: { languageCode: lang } } }],
});

// Lignes de traduction réellement servies pour une demande en `lang`.
export function servedTranslationWhere(
  lang: string,
): Prisma.CardTranslationWhereInput {
  if (lang === DEFAULT_LANG) return { languageCode: DEFAULT_LANG };
  return {
    OR: [
      { languageCode: lang, card: servedIn(lang) },
      { languageCode: DEFAULT_LANG, card: { NOT: servedIn(lang) } },
    ],
  };
}

// Cartes dont la traduction servie vérifie `condition`.
function whereServedTranslation(
  lang: string,
  condition: Prisma.CardTranslationWhereInput,
): Prisma.CardWhereInput {
  const inLang = (languageCode: string): Prisma.CardWhereInput => ({
    translations: { some: { languageCode, ...condition } },
  });

  if (lang === DEFAULT_LANG) return inLang(DEFAULT_LANG);
  return {
    OR: [
      { AND: [servedIn(lang), inLang(lang)] },
      { AND: [{ NOT: servedIn(lang) }, inLang(DEFAULT_LANG)] },
    ],
  };
}

// Illustrations dont l'image servie en `lang` est rangée dans un de ces produits.
function variantInProducts(
  lang: string,
  codes: string[],
): Prisma.CardVariantWhereInput {
  const imageIn = (languageCode: string): Prisma.CardVariantWhereInput => ({
    images: {
      some: {
        languageCode,
        products: { some: { product: { code: { in: codes } } } },
      },
    },
  });

  if (lang === DEFAULT_LANG) return imageIn(DEFAULT_LANG);
  return {
    OR: [
      imageIn(lang),
      {
        AND: [
          { images: { none: { languageCode: lang } } },
          imageIn(DEFAULT_LANG),
        ],
      },
    ],
  };
}

const banned: Prisma.FormatLegalityWhereInput = { status: 'Banned' };

// Standard : non bannie, et bloc dans la fenêtre ou carte toujours permise.
function whereLegality(
  legality: NonNullable<CardQueryDto['legality']>,
  now: Date,
): Prisma.CardWhereInput {
  if (legality === 'banned') return { legalities: { some: banned } };
  const format = { code: legality };
  const notBanned: Prisma.CardWhereInput = {
    legalities: { none: { ...banned, format } },
  };
  if (legality === 'extra') return notBanned;
  return {
    AND: [
      notBanned,
      {
        OR: [
          { block: { in: standardBlocks(now) } },
          { legalities: { some: { status: 'Legal', format } } },
        ],
      },
    ],
  };
}

export function buildCardWhere(query: CardQueryDto): Prisma.CardWhereInput {
  const {
    category,
    attribute,
    colors,
    q,
    names,
    excludeNames,
    tags,
    types,
    products,
    lang = DEFAULT_LANG,
    costs,
    counters,
    blocks,
    legality,
  } = query;

  // Plusieurs conditions ont besoin de `OR` : on les combine sous `AND` pour qu'elles ne s'écrasent pas.
  const and: Prisma.CardWhereInput[] = [
    { OR: [hasImageIn(lang), hasImageIn(DEFAULT_LANG)] },
  ];
  if (q) {
    and.push(
      whereServedTranslation(lang, {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { effect: { contains: q, mode: 'insensitive' } },
        ],
      }),
    );
  }
  // Les noms cités par un effet resté en anglais sont anglais, quelle que soit la langue demandée.
  const named = (list: string[]): Prisma.CardWhereInput => ({
    OR: [
      whereServedTranslation(lang, { name: { in: list } }),
      {
        translations: {
          some: { languageCode: DEFAULT_LANG, name: { in: list } },
        },
      },
    ],
  });
  if (names?.length) and.push(named(names));
  if (excludeNames?.length) and.push({ NOT: named(excludeNames) });
  if (counters?.length) {
    and.push({
      OR: [
        { counterAmount: { in: counters } },
        ...(counters.includes(0) ? [{ counterAmount: null }] : []),
      ],
    });
  }

  if (products?.length) {
    and.push({ variants: { some: variantInProducts(lang, products) } });
  }

  if (legality) and.push(whereLegality(legality, new Date()));

  return {
    ...(blocks?.length && { block: { in: blocks } }),
    ...(category?.length && { category: { in: category } }),
    ...(attribute && { attributes: { has: attribute } }),
    ...(colors?.length && { colors: { hasSome: colors } }),
    ...(tags?.length && { tags: { some: { tag: { code: { in: tags } } } } }),
    ...(types?.length && {
      types: { some: { type: { code: { in: types } } } },
    }),
    ...(costs?.length && { cost: { in: costs } }),
    AND: and,
  };
}
