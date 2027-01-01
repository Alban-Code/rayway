import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/generated/prisma/client.js';
import { createTestApp } from './app.js';
import { PASSWORD, signUp, WEB_ORIGIN, type TestSession } from './session.js';
import { createDeck } from './decks-helpers.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Ce que la base garde d'une personne.
async function traces(userId: string) {
  return {
    users: await prisma.user.count({ where: { id: userId } }),
    accounts: await prisma.account.count({ where: { userId } }),
    sessions: await prisma.session.count({ where: { userId } }),
    decks: await prisma.deck.count({ where: { userId } }),
    deckCards: await prisma.deckCard.count({ where: { deck: { userId } } }),
  };
}

describe('POST /api/auth/delete-user', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
    await prisma.$disconnect();
  });

  const deleteUser = (session: TestSession, body: object) =>
    request(app.getHttpServer())
      .post('/api/auth/delete-user')
      .set('Origin', WEB_ORIGIN)
      .set('Cookie', session.cookie)
      .send(body);

  it('efface le compte, ses sessions et ses decks, sans toucher aux autres', async () => {
    const alice = await signUp(app, 'Alice');
    const bob = await signUp(app, 'Bob');
    await createDeck(app, alice);
    await createDeck(app, bob);
    const bobBefore = await traces(bob.user.id);

    const res = await deleteUser(alice, { password: PASSWORD });

    expect(res.status).toBe(200);
    expect(await traces(alice.user.id)).toEqual({
      users: 0,
      accounts: 0,
      sessions: 0,
      decks: 0,
      deckCards: 0,
    });
    expect(await traces(bob.user.id)).toEqual(bobBefore);
    await request(app.getHttpServer())
      .get('/api/users/me')
      .set('Cookie', alice.cookie)
      .expect(401);
  });

  // La session vient d'être ouverte : Better Auth, laissé à lui-même, s'en contenterait.
  it.each([
    ['sans mot de passe', {}],
    ['avec un mot de passe vide', { password: '' }],
    ['avec un mauvais mot de passe', { password: 'pas-le-bon-mot-de-passe' }],
  ])('garde le compte %s', async (_, body) => {
    const alice = await signUp(app, 'Alice');

    const res = await deleteUser(alice, body);

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'INVALID_PASSWORD' });
    expect(await traces(alice.user.id)).toMatchObject({ users: 1 });
  });
});
