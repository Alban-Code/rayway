import type { INestApplication } from '@nestjs/common';
import type { Express } from 'express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { auth } from '../../src/auth/auth.js';
import { createTestApp } from './app.js';
import { WEB_ORIGIN } from './session.js';

// Qui accède à quoi. Une route ajoutée fait échouer ce fichier tant qu'elle n'est pas déclarée ici,
// et dans le tableau de docs/securite.md.
const NEST_ROUTES = {
  // Posée par Nest pour ses middlewares : elle laisse passer vers la suivante.
  'ALL /api': 'session',
  'GET /api': 'session',
  'GET /api/cards': 'public',
  'GET /api/cards/names': 'public',
  'GET /api/cards/:code': 'public',
  'GET /api/products': 'public',
  'GET /api/types': 'public',
  'GET /api/users/me': 'session',
  'GET /api/decks': 'session',
  'POST /api/decks': 'session',
  'GET /api/decks/:id': 'session',
  'PUT /api/decks/:id': 'session',
  'DELETE /api/decks/:id': 'session',
};

// Les seules routes de Better Auth qui répondent : les autres sont fermées dans auth.ts.
const OPEN_AUTH_ROUTES = [
  '/callback/:id',
  '/delete-user',
  '/error',
  '/get-session',
  '/ok',
  '/request-password-reset',
  '/reset-password',
  '/reset-password/:token',
  '/send-verification-email',
  '/sign-in/email',
  '/sign-out',
  '/sign-up/email',
  '/verify-email',
];

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
type Layer = {
  route?: { path: unknown; methods: Partial<Record<Method, boolean>> };
};

let app: INestApplication<App>;

beforeAll(async () => {
  // En production : sans les routes de Swagger.
  vi.stubEnv('NODE_ENV', 'production');
  app = await createTestApp();
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await app?.close();
});

function mountedRoutes(): { label: string; method: Method; path: string }[] {
  const express = app.getHttpAdapter().getInstance() as Express;
  return (express.router.stack as unknown as Layer[]).flatMap(({ route }) => {
    if (!route) return [];
    const path = String(route.path);
    const methods = Object.keys(route.methods) as Method[];
    // Une route @All() accepte tous les verbes : un GET suffit à la sonder.
    return methods.length > 1
      ? [{ label: `ALL ${path}`, method: 'get' as const, path }]
      : [
          {
            label: `${methods[0].toUpperCase()} ${path}`,
            method: methods[0],
            path,
          },
        ];
  });
}

describe("droits d'accès", () => {
  it('sont ceux déclarés, sur toutes les routes de Nest', async () => {
    const access: Record<string, string> = {};
    for (const { label, method, path } of mountedRoutes()) {
      const url = path.replace(/:\w+/g, 'inconnu');
      const res = await request(app.getHttpServer())[method](url);
      access[label] = res.status === 401 ? 'session' : 'public';
    }

    expect(access).toEqual(NEST_ROUTES);
  });

  const authRoutes = [
    ...new Map(
      Object.values(auth.api as Record<string, unknown>).flatMap((endpoint) => {
        const { path, options } = endpoint as {
          path?: string;
          options?: { method?: string | string[] };
        };
        const method = [options?.method ?? 'GET'].flat()[0].toLowerCase();
        return path ? [[path, method as Method] as const] : [];
      }),
    ),
  ];

  it('ne laissent ouvertes que les routes utiles de Better Auth', async () => {
    const open: string[] = [];
    for (const [path, method] of authRoutes) {
      const url = `/api/auth${path.replace(/:\w+/g, 'inconnu')}`;
      const res = await request(app.getHttpServer())
        [method](url)
        .set('Origin', WEB_ORIGIN);
      if (res.status !== 404) open.push(path);
    }

    expect(open.sort()).toEqual(OPEN_AUTH_ROUTES);
  });

  it.each(['/verify-password/', '//verify-password', '/Verify-Password'])(
    'ne rouvrent pas une route fermée écrite %s',
    async (path) => {
      const res = await request(app.getHttpServer())
        .post(`/api/auth${path}`)
        .set('Origin', WEB_ORIGIN)
        .send({ password: 'essai' });

      expect(res.status).toBe(404);
    },
  );
});
