import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { createDeck, listDecks } from './decks-helpers.js';
import { signUp } from './session.js';

type DeckPage = { items: { id: string }[]; total: number };

describe('GET /api/decks', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("ne liste et ne compte que mes decks, même si ceux d'un autre sont publics", async () => {
    const alice = await signUp(app, 'Alice');
    const bob = await signUp(app, 'Bob');
    const mine = await createDeck(app, alice);
    await createDeck(app, bob, { isPublic: true });

    const res = await listDecks(app, alice);

    expect(res.status).toBe(200);
    const body = res.body as DeckPage;
    expect(body.total).toBe(1);
    expect(body.items.map((d) => d.id)).toEqual([mine.id]);
  });

  it('pagine, du plus récemment modifié au plus ancien', async () => {
    const alice = await signUp(app, 'Alice');
    const first = await createDeck(app, alice);
    const second = await createDeck(app, alice);
    const third = await createDeck(app, alice);

    const page1 = await listDecks(app, alice, '?page=1&limit=2');
    const page2 = await listDecks(app, alice, '?page=2&limit=2');

    expect(page1.body).toMatchObject({ total: 3, page: 1, limit: 2 });
    expect(page2.body).toMatchObject({ total: 3, page: 2, limit: 2 });
    const ids = (body: unknown) => (body as DeckPage).items.map((d) => d.id);
    expect(ids(page1.body)).toEqual([third.id, second.id]);
    expect(ids(page2.body)).toEqual([first.id]);
  });

  it("renvoie une liste vide quand je n'ai aucun deck", async () => {
    const alice = await signUp(app, 'Alice');

    const res = await listDecks(app, alice);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ items: [], total: 0 });
  });

  it('refuse un anonyme', async () => {
    const res = await request(app.getHttpServer()).get('/api/decks');

    expect(res.status).toBe(401);
  });
});
