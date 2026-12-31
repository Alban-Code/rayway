// Fichier à part : la configuration n'est lue qu'au premier import.
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import request from 'supertest';
import {
  createProductionApp,
  signIn,
  SIGN_IN_LIMIT,
} from './rate-limit-helpers.js';

describe('limitation de débit, derrière un proxy', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    vi.stubEnv('TRUSTED_PROXY_HOPS', '1');
    app = await createProductionApp();
  }, 30_000);

  afterAll(async () => {
    vi.unstubAllEnvs();
    await app?.close();
  });

  // Le proxy ajoute l'adresse réelle à la fin : tout ce qui la précède vient du client.
  it('compte par adresse réelle du client, quoi qu’il ait écrit avant', async () => {
    for (let i = 1; i <= SIGN_IN_LIMIT; i++) {
      const res = await signIn(app, `203.0.113.${i}, 198.51.100.1`);
      expect(res.status).toBe(401);
    }

    const blocked = await signIn(app, '203.0.113.99, 198.51.100.1');
    const otherClient = await signIn(app, '198.51.100.2');

    expect(blocked.status).toBe(429);
    expect(otherClient.status).toBe(401);
  });

  // Les routes hors authentification passent par un autre compteur, qui lit la même adresse.
  it('compte aussi par adresse réelle hors authentification', async () => {
    const get = (forwardedFor: string) =>
      request(app.getHttpServer())
        .get('/api/cards')
        .set('X-Forwarded-For', forwardedFor);
    for (let i = 1; i <= 300; i++) await get('203.0.113.9, 198.51.100.3');

    const blocked = await get('203.0.113.10, 198.51.100.3');
    const otherClient = await get('198.51.100.4');

    expect(blocked.status).toBe(429);
    expect(otherClient.status).toBe(200);
  });
});
