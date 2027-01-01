import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import request from 'supertest';
import { createTestApp } from './app.js';

describe('produits', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  async function get<T>(path: string): Promise<T> {
    const res = await request(app.getHttpServer()).get(path);
    expect(res.status).toBe(200);
    return res.body as T;
  }

  type Card = { code: string; variants: { variantCode: string }[] };

  // Chaque carte trouvée avec l'illustration servie en premier.
  async function shown(query: string): Promise<[string, string][]> {
    const body = await get<{ items: Card[] }>(`/api/cards?limit=100&${query}`);
    return body.items.map((c) => [c.code, c.variants[0].variantCode]);
  }

  it('les liste dans leur ordre, nommés en anglais faute de traduction', async () => {
    expect(await get('/api/products?lang=fr')).toEqual([
      { code: 'OP-01', name: 'ROMANCE DAWN' },
      { code: 'EB-01', name: 'MEMORIAL COLLECTION' },
      { code: 'PRB-01', name: 'THE BEST' },
      { code: 'ST-01', name: 'Straw Hat Crew' },
      { code: 'PROMO', name: 'Carte promo' },
    ]);
  });

  it("filtre les cartes et montre l'illustration du produit", async () => {
    expect(await shown('products=PRB-01')).toEqual([
      ['OP01-001', 'OP01-001_p1'],
      // La version normale du produit passe avant sa parallèle.
      ['OP01-004', 'OP01-004'],
      ['OP01-006', 'OP01-006_p1'],
    ]);
  });

  it("prend l'illustration du premier produit dans l'ordre de la liste", async () => {
    expect(await shown('products=PRB-01&products=OP-01')).toEqual([
      ['OP01-001', 'OP01-001'],
      ['OP01-004', 'OP01-004'],
      ['OP01-006', 'OP01-006'],
      ['OP01-016', 'OP01-016'],
    ]);
  });

  it("suit l'édition de l'image servie", async () => {
    expect(await shown('lang=fr&products=PROMO')).toEqual([
      ['OP01-006', 'OP01-006_p1'],
    ]);
    // Sans image française, l'illustration reste rangée comme en anglais.
    expect(await shown('lang=fr&products=PRB-01')).toEqual([
      ['OP01-001', 'OP01-001_p1'],
      ['OP01-004', 'OP01-004'],
    ]);
  });

  it('ne trouve rien pour un produit inconnu', async () => {
    expect(await shown('products=OP-99')).toEqual([]);
  });
});
