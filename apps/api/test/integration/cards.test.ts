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
