import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { createDeck, deckPayload, getDeck, line } from './decks-helpers.js';
import { signUp, type TestSession } from './session.js';

describe('PUT /api/decks/:id', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  const changes = deckPayload({
    name: 'Nouveau nom',
    cards: [line('OP01-004', 2), line('OP01-006', 1)],
  });

  function put(session: TestSession, id: string, body: object) {
    return request(app.getHttpServer())
      .put(`/api/decks/${id}`)
      .set('Cookie', session.cookie)
      .send(body);
  }

  it('remplace les anciennes cartes de mon deck par les nouvelles', async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice);

    const res = await put(alice, deck.id, changes);

    expect(res.status).toBe(200);
    const read = await getDeck(app, alice, deck.id);
    expect(read.body).toMatchObject({ name: 'Nouveau nom', cardCount: 3 });
    const { cards } = read.body as { cards: { code: string }[] };
    expect(cards.map((c) => c.code).sort()).toEqual(['OP01-004', 'OP01-006']);
  });

  it('laisse le deck inchangé quand une règle refuse la modification', async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice);
    const before = await getDeck(app, alice, deck.id);

    const res = await put(
      alice,
      deck.id,
      deckPayload({
        name: 'Nouveau nom',
        cards: [line('OP01-016', 3), line('OP01-016_p1', 2)],
      }),
    );

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'DECK_TOO_MANY_COPIES' });
    expect((await getDeck(app, alice, deck.id)).body).toEqual(before.body);
  });

  // La langue inconnue n'est refusée que par la base, pendant l'écriture : les cartes déjà effacées doivent revenir.
  it("laisse le deck inchangé quand l'écriture échoue en base", async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice);
    const before = await getDeck(app, alice, deck.id);

    const res = await put(
      alice,
      deck.id,
      deckPayload({ cards: [line('OP01-004', 1, 'xx')] }),
    );

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'DECK_UNKNOWN_LANGUAGE' });
    expect((await getDeck(app, alice, deck.id)).body).toEqual(before.body);
  });

  it.each([
    ['privé', false],
    ['public', true],
  ])("ne modifie pas le deck %s d'un autre", async (_, isPublic) => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice, { isPublic });
    const before = await getDeck(app, alice, deck.id);
    const bob = await signUp(app, 'Bob');

    const res = await put(bob, deck.id, changes);

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'DECK_NOT_FOUND' });
    expect((await getDeck(app, alice, deck.id)).body).toEqual(before.body);
  });

  it('refuse un anonyme', async () => {
    const alice = await signUp(app, 'Alice');
    const deck = await createDeck(app, alice, { isPublic: true });

    const res = await request(app.getHttpServer())
      .put(`/api/decks/${deck.id}`)
      .send(changes);

    expect(res.status).toBe(401);
  });
});
