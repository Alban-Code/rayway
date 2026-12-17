import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';

// L'origine du front, celle que trustedOrigins autorise.
export const WEB_ORIGIN = 'http://localhost:5173';

export type TestSession = {
  user: { id: string; name: string; email: string };
  // À renvoyer tel quel : request(...).get(url).set('Cookie', session.cookie)
  cookie: string;
};

// Inscrit un utilisateur fictif par la vraie route de Better Auth, qui le connecte dans la foulée.
export async function signUp(
  app: INestApplication<App>,
  name: string,
): Promise<TestSession> {
  const res = await request(app.getHttpServer())
    .post('/api/auth/sign-up/email')
    .set('Origin', WEB_ORIGIN)
    .send({
      name,
      email: `${name.toLowerCase()}@example.test`,
      password: 'mot-de-passe-de-test',
    });

  if (res.status !== 200) {
    throw new Error(
      `Inscription de ${name} refusée (${res.status}) : ${res.text}`,
    );
  }

  // Un Set-Cookie vaut "nom=valeur; Path=/; HttpOnly..." : seul "nom=valeur" repart vers le serveur.
  const setCookie = res.get('Set-Cookie') ?? [];
  const cookie = setCookie.map((c) => c.split(';')[0]).join('; ');
  if (!cookie) throw new Error(`Inscription de ${name} : aucun cookie reçu`);

  const { user } = res.body as { user: TestSession['user'] };
  return { user: { id: user.id, name: user.name, email: user.email }, cookie };
}
