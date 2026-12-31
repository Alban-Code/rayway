import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import request from 'supertest';

// Better Auth ne limite qu'en production et le décide à l'import : d'où l'import différé.
export async function createProductionApp(): Promise<INestApplication<App>> {
  vi.stubEnv('NODE_ENV', 'production');
  const { createTestApp } = await import('./app.js');
  return createTestApp();
}

export function signIn(app: INestApplication<App>, forwardedFor?: string) {
  const req = request(app.getHttpServer())
    .post('/api/auth/sign-in/email')
    .set('Origin', 'http://front.test');
  if (forwardedFor) req.set('X-Forwarded-For', forwardedFor);
  return req.send({ email: 'personne@exemple.fr', password: 'mauvais-mdp' });
}

// Les tentatives autorisées par Better Auth sur la connexion, par tranche de 10 s.
export const SIGN_IN_LIMIT = 3;
