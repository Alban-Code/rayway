import {
  INestApplication,
  NestApplicationOptions,
  ValidationPipe,
} from '@nestjs/common';

// À passer à la création de l'app : Better Auth lit lui-même le corps brut des requêtes.
export const appOptions: NestApplicationOptions = { bodyParser: false };

// Réglages partagés entre main.ts et les tests d'intégration : ce qui est ici est testé.
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.enableShutdownHooks();
  app.setGlobalPrefix('api');
  app.enableCors({ origin: 'http://localhost:5173', credentials: true });
}
