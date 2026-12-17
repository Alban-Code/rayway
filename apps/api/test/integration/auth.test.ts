import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { signUp, WEB_ORIGIN } from './session.js';

describe("vérification d'origine de Better Auth", () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  const signIn = (origin: string) =>
    request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', origin)
      .send({ email: 'alice@example.test', password: 'mot-de-passe-de-test' });

  // Mêmes identifiants valides dans les deux tests : seule l'origine change.
  beforeEach(async () => {
    await signUp(app, 'Alice');
  });

  it("accepte une connexion depuis l'origine du front", async () => {
    const res = await signIn(WEB_ORIGIN);

    expect(res.status).toBe(200);
  });

  it('refuse la même connexion depuis une origine inconnue', async () => {
    const res = await signIn('https://site-pourri.example');

    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ code: 'INVALID_ORIGIN' });
  });
});
