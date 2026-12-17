import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module.js';
import { appOptions, configureApp } from '../../src/configure-app.js';

// Le vrai AppModule, sans aucun provider remplacé, avec les mêmes réglages que main.ts. Aucun port ouvert.
export async function createTestApp(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app =
    moduleRef.createNestApplication<INestApplication<App>>(appOptions);
  configureApp(app);
  await app.init();
  return app;
}
