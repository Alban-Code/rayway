import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

// Les routes de Better Auth ne passent pas par ce garde : elles ont leur propre limite.
@Module({
  imports: [
    // Par adresse et par route. Ouvrir un deck lit ses cartes une à une, jusqu'à une cinquantaine :
    // le plafond doit en laisser passer plusieurs de suite. /images, hors de Nest, n'est pas limité.
    ThrottlerModule.forRoot([{ ttl: 10_000, limit: 300 }]),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class RateLimitModule {}
