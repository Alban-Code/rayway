import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import request from 'supertest';
import { createTestApp } from './app.js';
import catalog from './fixtures/catalog.json' with { type: 'json' };

describe('catalogue, sans session', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('renvoie les cartes semées', async () => {
    const res = await request(app.getHttpServer()).get('/api/cards?limit=100');

    expect(res.status).toBe(200);
    const body = res.body as { total: number; items: { code: string }[] };
    expect(body.total).toBe(catalog.cards.length);
    const codes = body.items.map((card: { code: string }) => card.code);
    expect(codes).toEqual(catalog.cards.map((card) => card.code).sort());
  });

  it('valide les paramètres comme en prod', async () => {
    const res = await request(app.getHttpServer()).get('/api/cards?limit=0');

    expect(res.status).toBe(400);
  });

  it("garde le guard d'auth de la prod sur les autres routes", async () => {
    const res = await request(app.getHttpServer()).get('/api/decks');

    expect(res.status).toBe(401);
  });
});

describe('catalogue, filtres et langue', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  async function codes(query: string): Promise<string[]> {
    const res = await request(app.getHttpServer()).get(
      `/api/cards?limit=100&${query}`,
    );
    expect(res.status).toBe(200);
    return (res.body as { items: { code: string }[] }).items.map((c) => c.code);
  }

  const events = ['OP01-029', 'OP01-030', 'OP01-086', 'OP01-087'];
  const blue = [
    'OP01-060',
    'OP01-063',
    'OP01-064',
    'OP01-066',
    'OP01-067',
    'OP01-070',
    'OP01-073',
    'OP01-078',
    'OP01-086',
    'OP01-087',
  ];

  it('filtre par couleur', async () => {
    expect(await codes('colors=Blue')).toEqual(blue);
  });

  it('filtre par catégorie', async () => {
    expect(await codes('category=Event')).toEqual(events);
  });

  it('combine couleur et catégorie', async () => {
    expect(await codes('colors=Blue&category=Event')).toEqual([
      'OP01-086',
      'OP01-087',
    ]);
  });

  it.each([
    ['dans la langue demandée', 'OP01-006', 'O-Tama', 'fr'],
    ['en anglais faute de français', 'OP01-004', 'Usopp', 'en'],
  ])('sert une carte %s', async (_, code, name, language) => {
    const res = await request(app.getHttpServer()).get(
      `/api/cards/${code}?lang=fr`,
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ code, name, language });
  });

  it("répond 404 pour une carte qui n'existe pas", async () => {
    const res = await request(app.getHttpServer()).get('/api/cards/OP99-999');

    expect(res.status).toBe(404);
  });
});
