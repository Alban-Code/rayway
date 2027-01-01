import {
  INestApplication,
  NestApplicationOptions,
  ValidationPipe,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Express } from 'express';
import helmet from 'helmet';
import { setClientIpHeader } from './common/client-ip.js';
import { env } from './common/env.js';
import { RejectNullCharacterPipe } from './common/reject-null-character.pipe.js';

// À passer à la création de l'app : Better Auth lit lui-même le corps brut des requêtes.
export const appOptions: NestApplicationOptions = { bodyParser: false };

// Réglages partagés entre main.ts et les tests d'intégration : ce qui est ici est testé.
export function configureApp(app: INestApplication): void {
  // Avant tout : req.ip, qui sert à compter les requêtes, en dépend.
  const express = app.getHttpAdapter().getInstance() as Express;
  express.set('trust proxy', env.TRUSTED_PROXY_HOPS);
  app.use(setClientIpHeader);
  // En local le front et l'API n'ont pas le même port : « same-origin », le défaut, bloquerait les images.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));
  app.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true }),
    new RejectNullCharacterPipe(),
  );
  app.enableShutdownHooks();
  app.setGlobalPrefix('api');
  app.enableCors({ origin: env.WEB_ORIGIN, credentials: true });
  if (process.env.NODE_ENV !== 'production') setupSwagger(app);
}

function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Rayway API')
    .setDescription('One Piece TCG companion API')
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, config),
  );
}
