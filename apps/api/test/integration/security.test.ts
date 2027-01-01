import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import type { App } from 'supertest/types.js';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { appOptions, configureApp } from '../../src/configure-app.js';
import { createTestApp } from './app.js';

describe('en-têtes de sécurité', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  // Une route Nest, Better Auth et un 404 répondent chacun par un chemin différent.
  // /images n'est pas couvert : ServeStaticModule ne monte rien dans une app de test.
  it.each([
    ['/api/cards', 200],
    ['/api/auth/ok', 200],
    ['/api/inconnue', 404],
  ])('pose les en-têtes de helmet sur %s', async (path, status) => {
    const res = await request(app.getHttpServer()).get(path);

    expect(res.status).toBe(status);
    expect(res.headers['content-security-policy']).toContain(
      "default-src 'self'",
    );
    expect(res.headers['strict-transport-security']).toContain('max-age=');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers).not.toHaveProperty('x-powered-by');
  });

  // En local le front est sur un autre port : « same-origin » lui interdirait d'afficher les images.
  it('laisse un front du même site charger les images', async () => {
    const res = await request(app.getHttpServer()).get('/api/cards');

    expect(res.headers['cross-origin-resource-policy']).toBe('same-site');
  });
});

describe('images de cartes', () => {
  let app: INestApplication<App>;

  // NestFactory, comme main.ts : ServeStaticModule ne monte rien dans une app de test.
  beforeAll(async () => {
    app = await NestFactory.create(AppModule, new ExpressAdapter(), {
      ...appOptions,
      logger: false,
    });
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('sont servies sans session', async () => {
    // Le dossier d'images des tests est celui des fixtures.
    const res = await request(app.getHttpServer()).get('/images/catalog.json');

    expect(res.status).toBe(200);
  });

  it.each(['/images/', '/images/en/absente.png', '/images/%00'])(
    'ne donnent pas le chemin du serveur sur %s',
    async (path) => {
      const res = await request(app.getHttpServer()).get(path);

      expect(res.status).toBe(404);
      expect(res.text).not.toMatch(/ENOENT|fixtures/);
    },
  );
});

const SWAGGER_PATHS = ['/api/docs', '/api/docs-json', '/api/docs-yaml'];

describe('Swagger', () => {
  let app: INestApplication<App>;

  afterEach(async () => {
    vi.unstubAllEnvs();
    await app?.close();
  });

  it.each(SWAGGER_PATHS)('sert %s en développement', async (path) => {
    vi.stubEnv('NODE_ENV', 'development');
    app = await createTestApp();

    const res = await request(app.getHttpServer()).get(path);

    expect(res.status).toBe(200);
  });

  it.each(SWAGGER_PATHS)('répond 404 sur %s en production', async (path) => {
    vi.stubEnv('NODE_ENV', 'production');
    app = await createTestApp();

    const res = await request(app.getHttpServer()).get(path);

    expect(res.status).toBe(404);
  });
});
