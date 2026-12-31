import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { TestSession } from './session.js';

export function line(
  variantCode: string,
  quantity: number,
  languageCode = 'en',
) {
  return { variantCode, languageCode, quantity };
}

// Le corps d'un deck valide pour les règles du jeu ; chaque test ne précise que ce qui le concerne.
export function deckPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Deck de test',
    isPublic: false,
    languageCode: 'en',
    leader: { variantCode: 'OP01-001', languageCode: 'en' },
    cards: [line('OP01-016', 4)],
    ...overrides,
  };
}

// Crée par la vraie route un deck valide appartenant à la personne connectée. Privé par défaut.
export async function createDeck(
  app: INestApplication<App>,
  session: TestSession,
  options: { isPublic?: boolean } = {},
): Promise<{ id: string }> {
  const res = await request(app.getHttpServer())
    .post('/api/decks')
    .set('Cookie', session.cookie)
    .send(
      deckPayload({
        name: `Deck de ${session.user.name}`,
        isPublic: options.isPublic ?? false,
      }),
    );

  if (res.status !== 201) {
    throw new Error(`Création du deck refusée (${res.status}) : ${res.text}`);
  }

  const { id } = res.body as { id: string };
  return { id };
}

export function getDeck(
  app: INestApplication<App>,
  session: TestSession,
  id: string,
) {
  return request(app.getHttpServer())
    .get(`/api/decks/${id}`)
    .set('Cookie', session.cookie);
}

export function listDecks(
  app: INestApplication<App>,
  session: TestSession,
  query = '',
) {
  return request(app.getHttpServer())
    .get(`/api/decks${query}`)
    .set('Cookie', session.cookie);
}
