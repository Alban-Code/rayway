import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { TestSession } from './session.js';

// Crée par la vraie route un deck valide appartenant à la personne connectée. Privé par défaut.
export async function createDeck(
  app: INestApplication<App>,
  session: TestSession,
  options: { isPublic?: boolean } = {},
): Promise<{ id: string }> {
  const res = await request(app.getHttpServer())
    .post('/api/decks')
    .set('Cookie', session.cookie)
    .send({
      name: `Deck de ${session.user.name}`,
      isPublic: options.isPublic ?? false,
      languageCode: 'en',
      leader: { variantCode: 'OP01-001', languageCode: 'en' },
      cards: [{ variantCode: 'OP01-016', languageCode: 'en', quantity: 4 }],
    });

  if (res.status !== 201) {
    throw new Error(`Création du deck refusée (${res.status}) : ${res.text}`);
  }

  const { id } = res.body as { id: string };
  return { id };
}
