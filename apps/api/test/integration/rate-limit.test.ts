import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import request from 'supertest';
import {
  createProductionApp,
  signIn,
  SIGN_IN_LIMIT,
} from './rate-limit-helpers.js';

describe('limitation de débit, sans proxy', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createProductionApp();
  }, 30_000);

  afterAll(async () => {
    vi.unstubAllEnvs();
    await app?.close();
  });

  it('répond 429 à trop de connexions, même avec un en-tête d’adresse forgé', async () => {
    for (let i = 1; i <= SIGN_IN_LIMIT; i++) {
      const res = await signIn(app, `203.0.113.${i}`);
      expect(res.status).toBe(401);
    }

    const res = await signIn(app, '203.0.113.99');

    expect(res.status).toBe(429);
    // Sans quoi le front ne pourrait pas lire la réponse.
    expect(res.headers['access-control-allow-origin']).toBe(
      'http://front.test',
    );
  });
});

describe('limitation de débit, suppression de compte', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createProductionApp();
  }, 30_000);

  afterAll(async () => {
    vi.unstubAllEnvs();
    await app?.close();
  });

  it('répond 429 à trop d’essais de mot de passe', async () => {
    const attempt = () =>
      request(app.getHttpServer())
        .post('/api/auth/delete-user')
        .set('Origin', 'http://front.test')
        .send({ password: 'mauvais-mdp' });

    for (let i = 1; i <= 3; i++) {
      expect((await attempt()).status).toBe(401);
    }

    expect((await attempt()).status).toBe(429);
  });
});

describe('limitation de débit, hors authentification', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createProductionApp();
  }, 30_000);

  afterAll(async () => {
    vi.unstubAllEnvs();
    await app?.close();
  });

  // Une route publique, et une route protégée appelée sans session : les deux se comptent.
  it.each([
    ['/api/cards', 200],
    ['/api/decks', 401],
  ])('répond 429 sur %s après 300 requêtes', async (path, status) => {
    for (let i = 1; i <= 300; i++) {
      const res = await request(app.getHttpServer()).get(path);
      expect(res.status).toBe(status);
    }

    const res = await request(app.getHttpServer()).get(path);

    expect(res.status).toBe(429);
  });
});
