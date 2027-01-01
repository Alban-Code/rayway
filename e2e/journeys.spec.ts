import { expect, test, type Page } from '@playwright/test';
import { compose } from './compose';
import { linkSentTo } from './mail';

// Les trois parcours se suivent avec le même compte : le premier le crée.
test.describe.configure({ mode: 'serial' });

const account = {
  name: 'Alice',
  email: `alice-${Date.now()}@example.test`,
  password: 'mot-de-passe-de-test',
};

// Better Auth refuse la quatrième connexion en 10 secondes : un parcours de plus qui se connecte devra en tenir compte.
async function signIn(page: Page) {
  await page.goto('/sign-in');
  await page.getByLabel('E-mail').fill(account.email);
  await page.getByLabel('Mot de passe').fill(account.password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL('/account');
}

test("inscription : le lien reçu par e-mail ouvre le compte", async ({ page, request }) => {
  await page.goto('/sign-up');
  await page.getByLabel('Nom').fill(account.name);
  await page.getByLabel('E-mail').fill(account.email);
  await page.getByLabel('Mot de passe').fill(account.password);
  // La stack de production réserve l'inscription aux invités : l'adresse est refusée, puis acceptée sans redémarrage.
  await page.getByRole('button', { name: 'Créer le compte' }).click();
  await expect(page.getByRole('alert')).toHaveText('Les inscriptions sont sur invitation');
  compose(`run --rm -T api npm run invite:prod -- add ${account.email}`);

  await page.getByRole('button', { name: 'Créer le compte' }).click();
  await expect(page.getByRole('heading', { name: 'Consultez vos e-mails' })).toBeVisible();

  await page.goto(await linkSentTo(request, account.email));

  await expect(page).toHaveURL('/account');
  await expect(page.getByText(account.email)).toBeVisible();
});

// Chaque test a un navigateur vierge : aucune session ne reste de l'inscription.
test('connexion : le compte retrouve sa session, puis la ferme', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText(account.email)).toBeVisible();

  // La session tient à un rechargement : le cookie est bien posé et renvoyé à travers Caddy.
  await page.reload();
  await expect(page.getByText(account.email)).toBeVisible();

  await page.getByRole('navigation').getByRole('button', { name: 'Déconnexion' }).click();
  await expect(page).toHaveURL('/sign-in');
  await page.goto('/account');
  await expect(page).toHaveURL('/sign-in');
});

test('construction d\'un deck : un Leader, des cartes, et le deck enregistré se retrouve', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Decks', exact: true }).click();
  await page.getByRole('link', { name: 'Créer mon premier deck' }).click();

  await page.getByRole('button', { name: 'Leader de test', exact: true }).click();
  // L'illustration passe par Caddy puis l'API, comme en production.
  const leaderArt = page.getByRole('complementary').locator('img');
  await expect.poll(() => leaderArt.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  await page.getByRole('button', { name: /^Recrue de test/ }).click();
  await page.getByRole('button', { name: /^Recrue de test/ }).click();
  await page.getByRole('button', { name: /^Vétéran de test/ }).click();
  // Une autre couleur que celle du Leader : la carte n'est pas proposée.
  await expect(page.getByRole('button', { name: /^Intrus bleu de test/ })).toHaveCount(0);
  await expect(page.getByText('3/50')).toBeVisible();

  await page.getByLabel('Nom').fill('Deck de bout en bout');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Deck enregistré.')).toBeVisible();

  // Relu depuis la liste, après un rechargement : il vient de la base, pas de la mémoire de la page.
  await page.goto('/decks');
  await page.getByRole('link', { name: /Deck de bout en bout/ }).click();
  await expect(page.getByRole('heading', { name: 'Deck de bout en bout' })).toBeVisible();
  await expect(page.getByTitle('Recrue de test')).toContainText('×2');
  await expect(page.getByTitle('Vétéran de test')).toContainText('×1');
});
