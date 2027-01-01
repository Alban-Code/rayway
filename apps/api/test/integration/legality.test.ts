import type { INestApplication } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import type { App } from 'supertest/types.js';
import request from 'supertest';
import { PrismaClient } from '../../src/generated/prisma/client.js';
import { syncLegality } from '../../src/ingestion/official/sync.js';
import { createTestApp } from './app.js';
import { assertTestDatabase } from './test-database.js';

const list = (...codes: string[]) =>
  `<div class="bgFrame"><ul>${codes
    .map(
      (c) =>
        `<li><a href="/cardlist/?search=true&amp;freewords=${c}">${c}</a></li>`,
    )
    .join('')}</ul></div>`;

const pages = {
  restriction: `<h3>Cards with Active Restrictions</h3>
    <h4>Banned Cards</h4>${list('OP01-006', 'OP99-999')}
    <h4>Banned Pair Cards</h4>${list('OP01-001', 'OP01-016')}`,
  block: `<h3>Cards Generally Permitted in Standard Regulation</h3>${list('OP01-004')}
    <h3>Cards Eligible for Use Under Block Number ④</h3>${list('OP01-005')}`,
};

const fetchPages =
  (served: Partial<typeof pages> = pages) =>
  (url: string) => {
    const html = url.includes('restriction')
      ? served.restriction
      : served.block;
    return Promise.resolve(html ?? '<main>Maintenance</main>');
  };

// Bloc imprimé sur les images de chaque carte ; les autres cartes n'en ont pas.
const printed: Record<string, number> = {
  'OP01-001': 1,
  'OP01-004': 1,
  'OP01-005': 1,
  'OP01-006': 2,
  'OP01-016': 2,
};

describe('blocs et légalité', () => {
  let app: INestApplication<App>;
  const prisma = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: assertTestDatabase(process.env.DATABASE_URL),
    }),
  });

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15') });
    for (const [code, block] of Object.entries(printed)) {
      await prisma.cardVariantImage.updateMany({
        where: { variant: { card: { code } } },
        data: { block },
      });
    }
    // Une réimpression plus récente : la carte prend le plus haut bloc de ses illustrations.
    await prisma.cardVariantImage.updateMany({
      where: { variant: { variantCode: 'OP01-016_p1' } },
      data: { block: 5 },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app?.close();
  });

  type Card = {
    code: string;
    block: number | null;
    banned: boolean;
    bannedPairs: { code: string; name: string }[];
  };

  async function get<T>(path: string): Promise<T> {
    const res = await request(app.getHttpServer()).get(path);
    expect(res.status).toBe(200);
    return res.body as T;
  }

  async function codes(query: string): Promise<string[]> {
    const body = await get<{ items: Card[] }>(`/api/cards?limit=100&${query}`);
    return body.items.map((c) => c.code);
  }

  const card = (code: string) => get<Card>(`/api/cards/${code}`);

  it('filtre par bloc, à choix multiple, liste du bloc 4 comprise', async () => {
    expect(await syncLegality(prisma, fetchPages())).toBe(true);

    expect(await codes('blocks=4')).toEqual(['OP01-005']);
    expect(await codes('blocks=4&blocks=5')).toEqual(['OP01-005', 'OP01-016']);
    expect((await card('OP01-016')).block).toBe(5);
  });

  it('distingue Standard, Extra et bannies', async () => {
    await syncLegality(prisma, fetchPages());
    const all = await codes('');

    // Bloc dans la fenêtre 2-5, ou carte toujours permise (OP01-004, bloc 1).
    expect(await codes('legality=standard')).toEqual([
      'OP01-004',
      'OP01-005',
      'OP01-016',
    ]);
    expect(await codes('legality=extra')).toEqual(
      all.filter((c) => c !== 'OP01-006'),
    );
    expect(await codes('legality=banned')).toEqual(['OP01-006']);
    expect(await card('OP01-004')).toMatchObject({ block: 1, banned: false });
  });

  it('avance la fenêtre Standard en avril', async () => {
    await syncLegality(prisma, fetchPages());
    vi.setSystemTime(new Date('2027-04-01'));

    expect(await codes('legality=standard')).toEqual([
      'OP01-004',
      'OP01-005',
      'OP01-016',
    ]);
    expect(await codes('legality=standard&blocks=2')).toEqual([]);
  });

  it('signale les paires interdites des deux côtés, sans les compter comme bannies', async () => {
    await syncLegality(prisma, fetchPages());

    expect(await card('OP01-001')).toMatchObject({
      banned: false,
      bannedPairs: [{ code: 'OP01-016', name: 'Nami' }],
    });
    expect((await card('OP01-016')).bannedPairs.map((p) => p.code)).toEqual([
      'OP01-001',
    ]);
  });

  it("garde les anciennes données d'une page qui n'est plus reconnue", async () => {
    await syncLegality(prisma, fetchPages());

    expect(await syncLegality(prisma, fetchPages({}))).toBe(false);

    expect(await codes('legality=banned')).toEqual(['OP01-006']);
    expect(await codes('blocks=4')).toEqual(['OP01-005']);
  });

  it('remplace les listes par celles du dernier passage', async () => {
    await syncLegality(prisma, fetchPages());

    await syncLegality(
      prisma,
      fetchPages({
        restriction: `<h3>Cards with Active Restrictions</h3>
          <h4>Banned Cards</h4>${list('OP01-004')}
          <h4>Banned Pair Cards</h4><p>There are currently no cards in this category.</p>`,
        block: pages.block,
      }),
    );

    expect(await codes('legality=banned')).toEqual(['OP01-004']);
    expect((await card('OP01-001')).bannedPairs).toEqual([]);
  });
});
