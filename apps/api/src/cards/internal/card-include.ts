import { DEFAULT_LANG } from '../../common/constants.js';
import { Prisma } from '../../generated/prisma/client.js';

// L'autre carte d'une paire interdite : son code et son nom suffisent.
const pairedCard = (lang: string) =>
  ({
    select: {
      code: true,
      translations: {
        where: { languageCode: { in: [lang, DEFAULT_LANG] } },
      },
    },
  }) satisfies Prisma.CardDefaultArgs;

export const cardInclude = (lang: string) =>
  ({
    set: true,
    legalities: { where: { status: 'Banned' } },
    banPairsAsA: { include: { cardB: pairedCard(lang) } },
    banPairsAsB: { include: { cardA: pairedCard(lang) } },
    translations: {
      where: { languageCode: { in: [lang, DEFAULT_LANG] } },
    },
    types: {
      include: {
        type: {
          include: {
            translations: {
              where: { languageCode: { in: [lang, DEFAULT_LANG] } },
            },
          },
        },
      },
      orderBy: { order: 'asc' },
    },
    variants: {
      include: {
        images: {
          where: { languageCode: { in: [lang, DEFAULT_LANG] } },
          include: { products: { include: { product: true } } },
        },
      },
      orderBy: [{ variantType: 'asc' }, { variantCode: 'asc' }],
    },
  }) satisfies Prisma.CardInclude;

export type CardWithRelations = Prisma.CardGetPayload<{
  include: ReturnType<typeof cardInclude>;
}>;
