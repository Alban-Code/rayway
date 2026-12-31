import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { createDeck, getDeck } from './decks-helpers.js';
import { signUp } from './session.js';

describe('GET /api/decks/:id', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('Accès à son propre deck privé', async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice);

    const res = await request(app.getHttpServer())
      .get(`/api/decks/${deck.id}`)
      .set('Cookie', alice.cookie);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: deck.id });
  });

  it("Accès à un deck public d'un autre user", async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice, { isPublic: true });

    const bob = await signUp(app, 'Bob');
    const res = await request(app.getHttpServer())
      .get(`/api/decks/${deck.id}`)
      .set('Cookie', bob.cookie);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: deck.id });
  });

  it("ne permet pas de distinguer le deck privé d'un autre d'un deck inexistant", async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice);

    const bob = await signUp(app, 'Bob');
    const res = await request(app.getHttpServer())
      .get(`/api/decks/${deck.id}`)
      .set('Cookie', bob.cookie);

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'DECK_NOT_FOUND' });

    const res2 = await request(app.getHttpServer())
      .get(`/api/decks/8909`)
      .set('Cookie', bob.cookie);

    expect(res2.status).toBe(res.status);
    expect(res2.body).toEqual(res.body);
  });

  it("Requête d'un anonyme sur un deck", async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice, { isPublic: true });

    const res = await request(app.getHttpServer()).get(`/api/decks/${deck.id}`);

    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/decks/:id', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("supprime mon deck, qui n'est alors plus lisible", async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice);

    const res = await request(app.getHttpServer())
      .delete(`/api/decks/${deck.id}`)
      .set('Cookie', alice.cookie);

    expect(res.status).toBe(204);
    expect((await getDeck(app, alice, deck.id)).status).toBe(404);
  });

  it.each([
    ['privé', false],
    ['public', true],
  ])("ne supprime pas le deck %s d'un autre", async (_, isPublic) => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice, { isPublic });
    const bob = await signUp(app, 'Bob');

    const res = await request(app.getHttpServer())
      .delete(`/api/decks/${deck.id}`)
      .set('Cookie', bob.cookie);

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'DECK_NOT_FOUND' });
    expect((await getDeck(app, alice, deck.id)).status).toBe(200);
  });

  it('répond 404 pour un deck inexistant', async () => {
    const alice = await signUp(app, 'Alice');

    const res = await request(app.getHttpServer())
      .delete('/api/decks/inexistant')
      .set('Cookie', alice.cookie);

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'DECK_NOT_FOUND' });
  });

  it('refuse un anonyme', async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice, { isPublic: true });

    const res = await request(app.getHttpServer()).delete(
      `/api/decks/${deck.id}`,
    );

    expect(res.status).toBe(401);
    expect((await getDeck(app, alice, deck.id)).status).toBe(200);
  });
});
