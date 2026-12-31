import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { deckPayload, getDeck, line, listDecks } from './decks-helpers.js';
import { signUp, type TestSession } from './session.js';

describe('POST /api/decks', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  function post(session: TestSession, body: object) {
    return request(app.getHttpServer())
      .post('/api/decks')
      .set('Cookie', session.cookie)
      .send(body);
  }

  async function expectNoDeck(session: TestSession) {
    const res = await listDecks(app, session);
    expect(res.body).toMatchObject({ total: 0 });
  }

  it('crée un deck relisible avec le même contenu', async () => {
    const alice = await signUp(app, 'Alice');

    const res = await post(
      alice,
      deckPayload({
        name: 'Zoro rush',
        description: 'Un essai',
        isPublic: true,
        cards: [line('OP01-016', 4), line('OP01-006_p1', 2, 'fr')],
      }),
    );

    expect(res.status).toBe(201);
    const { id } = res.body as { id: string };
    const read = await getDeck(app, alice, id);
    expect(read.status).toBe(200);
    expect(read.body).toMatchObject({
      name: 'Zoro rush',
      description: 'Un essai',
      isPublic: true,
      languageCode: 'en',
      cardCount: 6,
      leader: { variantCode: 'OP01-001', languageCode: 'en' },
    });
    const { cards } = read.body as { cards: unknown[] };
    expect(cards).toHaveLength(2);
    expect(cards).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: 'OP01-016', quantity: 4 }),
        expect.objectContaining({
          code: 'OP01-006',
          quantity: 2,
          languageCode: 'fr',
          name: 'O-Tama',
        }),
      ]),
    );
  });

  it('attribue le deck à la personne connectée, pas à celle que désigne le corps', async () => {
    const alice = await signUp(app, 'Alice');
    const bob = await signUp(app, 'Bob');

    const res = await post(alice, deckPayload({ userId: bob.user.id }));

    expect(res.status).toBe(201);
    expect((await listDecks(app, alice)).body).toMatchObject({ total: 1 });
    await expectNoDeck(bob);
  });

  it.each([
    ['sans nom', { name: undefined }],
    ['avec une quantité à 0', { cards: [line('OP01-016', 0)] }],
    ['avec une quantité à 5', { cards: [line('OP01-016', 5)] }],
  ])('refuse un corps %s sans rien écrire', async (_, overrides) => {
    const alice = await signUp(app, 'Alice');

    const res = await post(alice, deckPayload(overrides));

    expect(res.status).toBe(400);
    await expectNoDeck(alice);
  });

  // Les combinaisons de règles sont testées en unitaire : ici, le câblage et ce qui dépend de la base.
  it.each([
    ['DECK_UNKNOWN_VARIANT', { cards: [line('OP99-999', 1)] }],
    ['DECK_UNKNOWN_LANGUAGE', { cards: [line('OP01-016', 1, 'xx')] }],
    [
      'DECK_DUPLICATED_LINE',
      { cards: [line('OP01-016', 1), line('OP01-016', 1)] },
    ],
    [
      'DECK_TOO_MANY_COPIES',
      { cards: [line('OP01-016', 3), line('OP01-016_p1', 2)] },
    ],
  ])('répond %s sans créer de deck', async (code, overrides) => {
    const alice = await signUp(app, 'Alice');

    const res = await post(alice, deckPayload(overrides));

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code });
    await expectNoDeck(alice);
  });

  it('refuse un anonyme', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/decks')
      .send(deckPayload());

    expect(res.status).toBe(401);
  });
});
