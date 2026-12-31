import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ExpressAdapter } from '@nestjs/platform-express';
import { appOptions, configureApp } from './configure-app.js';

async function bootstrap() {
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(),
    appOptions,
  );
  configureApp(app);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
