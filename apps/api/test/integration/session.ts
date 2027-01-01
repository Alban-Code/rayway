import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { linkPath, outbox } from './outbox.js';

// L'origine du front, celle que trustedOrigins autorise.
export const WEB_ORIGIN = process.env.WEB_ORIGIN!;

export const PASSWORD = 'mot-de-passe-de-test';

export type TestSession = {
  user: { id: string; name: string; email: string };
  // À renvoyer tel quel : request(...).get(url).set('Cookie', session.cookie)
  cookie: string;
};

export const emailOf = (name: string) => `${name.toLowerCase()}@example.test`;

export function register(app: INestApplication<App>, name: string) {
  return request(app.getHttpServer())
    .post('/api/auth/sign-up/email')
    .set('Origin', WEB_ORIGIN)
    .send({
      name,
      email: emailOf(name),
      password: PASSWORD,
    });
}

// Un Set-Cookie vaut "nom=valeur; Path=/; HttpOnly..." : seul "nom=valeur" repart vers le serveur.
export function cookieOf(res: request.Response): string {
  const setCookie = res.get('Set-Cookie') ?? [];
  return setCookie.map((c) => c.split(';')[0]).join('; ');
}

// Inscrit un utilisateur fictif par la vraie route de Better Auth, puis suit le lien reçu, qui le connecte.
export async function signUp(
  app: INestApplication<App>,
  name: string,
): Promise<TestSession> {
  const res = await register(app, name);
  if (res.status !== 200) {
    throw new Error(
      `Inscription de ${name} refusée (${res.status}) : ${res.text}`,
    );
  }

  const mail = outbox.findLast((m) => m.to === emailOf(name));
  const verified = await request(app.getHttpServer()).get(linkPath(mail));
  const cookie = cookieOf(verified);
  if (!cookie) throw new Error(`Inscription de ${name} : aucun cookie reçu`);

  const { user } = res.body as { user: TestSession['user'] };
  return { user: { id: user.id, name: user.name, email: user.email }, cookie };
}
