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

  it("n'ouvre CORS qu'à l'origine du front", async () => {
    const res = await request(app.getHttpServer())
      .options('/api/decks')
      .set('Origin', 'https://site-pourri.example')
      .set('Access-Control-Request-Method', 'GET');

    // Le navigateur refuse la réponse : l'origine annoncée n'est pas celle de la page.
    expect(res.headers['access-control-allow-origin']).toBe(WEB_ORIGIN);
  });

  it('refuse la même connexion depuis une origine inconnue', async () => {
    const res = await signIn('https://site-pourri.example');

    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ code: 'INVALID_ORIGIN' });
  });
});
