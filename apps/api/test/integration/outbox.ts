import type { Mail } from '../../src/mail/mailer.js';

// Les e-mails que l'API aurait envoyés.
export const outbox: Mail[] = [];

// Le lien d'un e-mail, réduit à son chemin : supertest l'appelle sur l'app de test.
export function linkPath(mail: { text: string } | undefined): string {
  const link = mail?.text.match(/https?:\/\/\S+/)?.[0];
  if (!link) throw new Error('Aucun lien dans l’e-mail');
  const url = new URL(link);
  return url.pathname + url.search;
}
