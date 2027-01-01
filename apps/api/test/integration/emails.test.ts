import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { linkPath, outbox } from './outbox.js';
import {
  cookieOf,
  emailOf,
  PASSWORD,
  register,
  signUp,
  WEB_ORIGIN,
} from './session.js';

let app: INestApplication<App>;

beforeAll(async () => {
  app = await createTestApp();
});

afterAll(async () => {
  await app?.close();
});

const post = (path: string, body: object) =>
  request(app.getHttpServer())
    .post(`/api/auth${path}`)
    .set('Origin', WEB_ORIGIN)
    .send(body);

const signIn = (name: string, password = PASSWORD) =>
  post('/sign-in/email', { email: emailOf(name), password });

describe("vérification de l'adresse", () => {
  it('envoie un lien à l’inscription, sans connecter', async () => {
    const res = await register(app, 'Nami');

    expect(res.status).toBe(200);
    expect(cookieOf(res)).toBe('');
    expect(outbox).toMatchObject([{ to: emailOf('Nami') }]);
  });

  it('refuse la connexion d’un compte non vérifié et renvoie le lien', async () => {
    await register(app, 'Nami');
    outbox.length = 0;

    const res = await signIn('Nami');

    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ code: 'EMAIL_NOT_VERIFIED' });
    expect(outbox).toMatchObject([{ to: emailOf('Nami') }]);
  });

  it('renvoie le lien sur demande', async () => {
    await register(app, 'Nami');
    outbox.length = 0;

    const res = await post('/send-verification-email', {
      email: emailOf('Nami'),
    });

    expect(res.status).toBe(200);
    expect(outbox).toMatchObject([{ to: emailOf('Nami') }]);
  });

  it('connecte après un clic sur le lien, et ramène au front', async () => {
    await register(app, 'Nami');

    const res = await request(app.getHttpServer()).get(linkPath(outbox[0]));

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe(`${WEB_ORIGIN}/verify-email`);
    expect(cookieOf(res)).not.toBe('');
    expect((await signIn('Nami')).status).toBe(200);
  });

  it('écrit dans la langue du navigateur, en anglais à défaut', async () => {
    await register(app, 'Nami').set('Accept-Language', 'fr-FR,fr;q=0.9');
    await register(app, 'Usopp').set('Accept-Language', 'de');

    expect(outbox[0].subject).toBe('Confirmez votre adresse e-mail');
    expect(outbox[1].subject).toBe('Confirm your email address');
  });
});

describe('mot de passe oublié', () => {
  const NEW_PASSWORD = 'un-autre-mot-de-passe';
  const forgot = (name: string) =>
    post('/request-password-reset', {
      email: emailOf(name),
      redirectTo: `${WEB_ORIGIN}/reset-password`,
    });

  it('envoie un lien qui permet de choisir un nouveau mot de passe', async () => {
    const { cookie } = await signUp(app, 'Nami');
    outbox.length = 0;

    await forgot('Nami');
    const link = await request(app.getHttpServer()).get(linkPath(outbox[0]));
    const target = new URL(link.headers.location);
    expect(target.origin + target.pathname).toBe(
      `${WEB_ORIGIN}/reset-password`,
    );

    const res = await post('/reset-password', {
      token: target.searchParams.get('token'),
      newPassword: NEW_PASSWORD,
    });

    expect(res.status).toBe(200);
    expect((await signIn('Nami')).status).toBe(401);
    expect((await signIn('Nami', NEW_PASSWORD)).status).toBe(200);
    // Les sessions ouvertes avec l'ancien mot de passe tombent.
    await request(app.getHttpServer())
      .get('/api/decks')
      .set('Cookie', cookie)
      .expect(401);
  });
});

describe('mot de passe oublié, compte jamais vérifié', () => {
  // Le lien reçu prouve l'adresse : inutile d'en demander un second.
  it('permet de se connecter dès le nouveau mot de passe choisi', async () => {
    await register(app, 'Nami');
    outbox.length = 0;

    await post('/request-password-reset', {
      email: emailOf('Nami'),
      redirectTo: `${WEB_ORIGIN}/reset-password`,
    });
    const link = await request(app.getHttpServer()).get(linkPath(outbox[0]));
    const token = new URL(link.headers.location).searchParams.get('token');
    await post('/reset-password', { token, newPassword: 'nouveau-secret-1' });

    expect((await signIn('Nami', 'nouveau-secret-1')).status).toBe(200);
  });
});

describe('la réponse ne dit pas si une adresse existe', () => {
  beforeEach(async () => {
    await signUp(app, 'Nami');
    outbox.length = 0;
  });

  it.each([
    ['/request-password-reset', {}],
    ['/send-verification-email', {}],
  ])('%s répond pareil', async (path) => {
    const known = await post(path, { email: emailOf('Nami') });
    const unknown = await post(path, { email: emailOf('Personne') });

    expect(unknown.status).toBe(known.status);
    expect(unknown.body).toEqual(known.body);
    expect(outbox.map((m) => m.to)).not.toContain(emailOf('Personne'));
  });

  it('à l’inscription, répond comme pour un compte neuf et prévient le titulaire', async () => {
    const res = await register(app, 'Nami');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      token: null,
      user: { email: emailOf('Nami'), emailVerified: false },
    });
    expect(outbox).toMatchObject([
      { to: emailOf('Nami'), subject: 'You already have an account' },
    ]);
  });
});
