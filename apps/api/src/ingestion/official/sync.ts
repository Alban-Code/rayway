import type { PrismaClient } from '../../generated/prisma/client.js';
import { log } from '../punk-records/logger.js';
import {
  parseBlockPage,
  parseRestrictionPage,
  type BlockExceptions,
  type Restrictions,
} from './pages.js';

const SITE = 'https://en.onepiece-cardgame.com';
const RESTRICTION_URL = `${SITE}/rules/restriction/`;
const BLOCK_URL = `${SITE}/news/blockicon-card.html`;

// La liste du bloc 4 vaut jusqu'au 31 mars 2029.
const BLOCK_FOUR_END = new Date('2029-04-01');

export type FetchPage = (url: string) => Promise<string>;

const fetchOfficialPage: FetchPage = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
};

/**
 * Met à jour bannies, paires et exceptions depuis les pages officielles, puis le bloc des cartes.
 * Une page illisible laisse ses anciennes données en place ; le résultat vaut alors `false`.
 */
export async function syncLegality(
  prisma: PrismaClient,
  fetchPage: FetchPage = fetchOfficialPage,
  now: Date = new Date(),
): Promise<boolean> {
  let ok = true;

  async function read<T>(url: string, parse: (html: string) => T) {
    try {
      return parse(await fetchPage(url));
    } catch (err) {
      ok = false;
      log.error({ event: 'legality_page_failed', url, error: String(err) });
      return null;
    }
  }

  const restrictions = await read(RESTRICTION_URL, parseRestrictionPage);
  if (restrictions) await saveRestrictions(prisma, restrictions);

  const exceptions = await read(BLOCK_URL, parseBlockPage);
  if (exceptions) await saveExceptions(prisma, exceptions);

  await computeBlocks(prisma, now);
  return ok;
}

async function cardIds(prisma: PrismaClient, codes: string[]) {
  const cards = await prisma.card.findMany({
    where: { code: { in: codes } },
    select: { id: true, code: true },
  });
  const ids = new Map(cards.map((c) => [c.code, c.id]));
  const unknown = [...new Set(codes)].filter((code) => !ids.has(code));
  if (unknown.length) log.warn({ event: 'legality_unknown_cards', unknown });
  return ids;
}

// Les formats dont les lignes `FormatLegality` sont écrites ici.
async function formatId(prisma: PrismaClient, code: 'standard' | 'extra') {
  const format = await prisma.format.upsert({
    where: { code },
    update: {},
    create: { code },
    select: { id: true },
  });
  return format.id;
}

// La page dit « any deck » : une bannie l'est dans les deux formats.
async function saveRestrictions(
  prisma: PrismaClient,
  { banned, pairs }: Restrictions,
) {
  const ids = await cardIds(prisma, [...banned, ...pairs.flat()]);
  const formats = [
    await formatId(prisma, 'standard'),
    await formatId(prisma, 'extra'),
  ];

  await prisma.$transaction([
    prisma.formatLegality.deleteMany({
      where: { formatId: { in: formats }, status: 'Banned' },
    }),
    prisma.formatLegality.createMany({
      data: formats.flatMap((id) =>
        banned.flatMap((code) => {
          const cardId = ids.get(code);
          return cardId
            ? [{ formatId: id, cardId, status: 'Banned' as const }]
            : [];
        }),
      ),
    }),
    prisma.cardBanPair.deleteMany(),
    prisma.cardBanPair.createMany({
      data: pairs.flatMap(([a, b]) => {
        const cardAId = ids.get(a);
        const cardBId = ids.get(b);
        return cardAId && cardBId ? [{ cardAId, cardBId }] : [];
      }),
      skipDuplicates: true,
    }),
  ]);
}

// Une carte toujours permise est une ligne « Legal » du format Standard.
async function saveExceptions(
  prisma: PrismaClient,
  { permitted, blockFour }: BlockExceptions,
) {
  const ids = await cardIds(prisma, [...permitted, ...blockFour]);
  const standard = await formatId(prisma, 'standard');

  await prisma.$transaction([
    prisma.formatLegality.deleteMany({
      where: { formatId: standard, status: 'Legal' },
    }),
    prisma.formatLegality.createMany({
      data: permitted.flatMap((code) => {
        const cardId = ids.get(code);
        return cardId
          ? [
              {
                formatId: standard,
                cardId,
                status: 'Legal' as const,
                // Date fixe : la carte peut aussi être bannie, et les deux lignes doivent différer.
                effectiveAt: new Date(0),
              },
            ]
          : [];
      }),
    }),
    prisma.card.updateMany({
      where: { eligibleBlock: { not: null } },
      data: { eligibleBlock: null },
    }),
    prisma.card.updateMany({
      where: { code: { in: blockFour } },
      data: { eligibleBlock: 4 },
    }),
  ]);
}

// GREATEST ignore les valeurs nulles.
async function computeBlocks(prisma: PrismaClient, now: Date) {
  const blockFourInForce = now < BLOCK_FOUR_END;
  await prisma.$executeRaw`
    UPDATE "Card" AS c SET "block" = GREATEST(
      (SELECT MAX(i."block") FROM "CardVariant" v
         JOIN "CardVariantImage" i ON i."variantId" = v."id"
        WHERE v."cardId" = c."id"),
      CASE WHEN ${blockFourInForce}::boolean THEN c."eligibleBlock" END
    )`;
}
