import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app.js';
import { signUp } from './session.js';

describe('GET /api/users/me', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("renvoie l'utilisateur de la session", async () => {
    // Deux utilisateurs : avec un seul, une route qui renverrait "le premier user de la base" passerait.
    await signUp(app, 'Bob');
    const alice = await signUp(app, 'Alice');

    const res = await request(app.getHttpServer())
      .get('/api/users/me')
      .set('Cookie', alice.cookie);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject(alice.user);
  });

  it('refuse un anonyme', async () => {
    const res = await request(app.getHttpServer()).get('/api/users/me');

    expect(res.status).toBe(401);
  });
});
