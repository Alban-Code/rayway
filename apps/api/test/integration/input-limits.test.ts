import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { deckPayload, line } from './decks-helpers.js';
import { outbox } from './outbox.js';
import { PASSWORD, signUp, WEB_ORIGIN } from './session.js';

let app: INestApplication<App>;

beforeAll(async () => {
  app = await createTestApp();
});

afterAll(async () => {
  await app?.close();
});

describe('entrées aberrantes, sans session', () => {
  it.each([
    '/api/cards?page=99999999999999999999',
    '/api/cards?costs=99999999999',
    '/api/cards?counters=-1',
    '/api/cards?q=%00',
    '/api/cards?tags=a%00b',
    '/api/cards/%00',
    '/api/types?lang=f%00',
    `/api/cards?q=${'x'.repeat(101)}`,
    `/api/cards?${'types=x&'.repeat(101)}`,
  ])('répond 400, pas 500, à %s', async (path) => {
    const res = await request(app.getHttpServer()).get(path);

    expect(res.status).toBe(400);
  });
});

describe('entrées aberrantes, sur un deck', () => {
  const create = async (overrides: Record<string, unknown>) => {
    const alice = await signUp(app, 'Alice');
    return request(app.getHttpServer())
      .post('/api/decks')
      .set('Cookie', alice.cookie)
      .send(deckPayload(overrides));
  };

  it.each([
    ['un nom trop long', { name: 'x'.repeat(101) }],
    ['une description trop longue', { description: 'x'.repeat(1001) }],
    ['un nom avec un caractère nul', { name: 'a\0b' }],
    ['trop de lignes', { cards: Array(101).fill(line('OP01-016', 1)) }],
  ])('refuse %s', async (_, overrides) => {
    const res = await create(overrides);

    expect(res.status).toBe(400);
  });

  it('accepte un nom et une description au plafond', async () => {
    const res = await create({
      name: 'x'.repeat(100),
      description: 'x'.repeat(1000),
    });

    expect(res.status).toBe(201);
  });
});

describe("entrées aberrantes, à l'inscription", () => {
  const register = (overrides: Record<string, unknown>) =>
    request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .set('Origin', WEB_ORIGIN)
      .send({
        name: 'Alice',
        email: 'alice@example.test',
        password: PASSWORD,
        ...overrides,
      });

  it.each([
    ['un nom trop long', { name: 'x'.repeat(51) }],
    ['un nom avec un caractère nul', { name: 'a\0b' }],
    ['un nom qui n’est pas un texte', { name: { a: 1 } }],
    ['une adresse trop longue', { email: `${'x'.repeat(250)}@example.test` }],
    ['une image', { image: 'javascript:alert(1)' }],
  ])('refuse %s, sans envoyer d’e-mail', async (_, overrides) => {
    const res = await register(overrides);

    expect(res.status).toBe(400);
    expect(outbox).toHaveLength(0);
  });

  it.each(['/reset-password/%00', '/verify-email?token=%00'])(
    'ne répond pas 500 à %s',
    async (path) => {
      const res = await request(app.getHttpServer()).get(`/api/auth${path}`);

      expect(res.status).toBeLessThan(500);
    },
  );
});
