import { expect, type APIRequestContext } from '@playwright/test';

// La fausse boîte aux lettres de docker-compose.local.yml.
const MAILPIT = 'http://127.0.0.1:8025/api/v1';

// Le lien reçu à cette adresse. L'API n'attend pas l'envoi avant de répondre : on patiente.
export async function linkSentTo(request: APIRequestContext, email: string) {
  let id = '';
  await expect
    .poll(
      async () => {
        const found = await request.get(`${MAILPIT}/search`, { params: { query: `to:${email}` } });
        id = (await found.json()).messages[0]?.ID ?? '';
        return id;
      },
      { message: `aucun e-mail pour ${email}` },
    )
    .not.toBe('');

  const message = await (await request.get(`${MAILPIT}/message/${id}`)).json();
  const link = /https?:\/\/\S+/.exec(message.Text)?.[0];
  expect(link, `aucun lien dans l'e-mail envoyé à ${email}`).toBeDefined();
  return link!;
}
