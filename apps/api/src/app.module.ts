import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { RateLimitModule } from './common/rate-limit.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';
import { CardsModule } from './cards/cards.module.js';
import { UsersModule } from './users/users.module.js';
import { TypesModule } from './types/types.module.js';
import { ServeStaticModule } from '@nestjs/serve-static';
import { resolve } from 'node:path';
import { DecksModule } from './decks/decks.module.js';

@Module({
  imports: [
    // Avant AuthModule : les gardes globaux suivent l'ordre des imports, et les refus 401 doivent compter.
    RateLimitModule,
    AuthModule,
    PrismaModule,
    CardsModule,
    ProductsModule,
    UsersModule,
    DecksModule,
    TypesModule,
    ServeStaticModule.forRoot({
      rootPath: resolve(process.env.IMAGE_STORAGE_PATH!),
      serveRoot: '/images',
      // Sinon une image absente renvoie vers un index.html, dont l'erreur donne le chemin sur le serveur.
      exclude: ['/images{/*path}'],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
