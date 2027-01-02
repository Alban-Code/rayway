import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { runInviteCommand } from '../../src/invitations/invitations.js';
import { outbox } from './outbox.js';
import { emailOf, PASSWORD, register, signUp, WEB_ORIGIN } from './session.js';

let app: INestApplication<App>;

// Le mode est lu à l'import de l'app : d'où l'import différé.
beforeAll(async () => {
  vi.stubEnv('SIGNUP_MODE', 'invite');
  const { createTestApp } = await import('./app.js');
  app = await createTestApp();
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await app?.close();
});

const invite = (...args: string[]) =>
  runInviteCommand(app.get(PrismaService), args);

describe('inscription sur invitation', () => {
  it('refuse tout le monde quand la liste est vide', async () => {
    const res = await register(app, 'Nami');

    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ code: 'SIGNUP_INVITE_ONLY' });
    expect(outbox).toEqual([]);
  });

  // Sans redémarrage : la même app accepte l'adresse dès qu'elle est ajoutée.
  it('accepte une adresse ajoutée par la commande', async () => {
    await invite('add', 'nami@example.test');

    const res = await register(app, 'Nami');

    expect(res.status).toBe(200);
    expect(outbox).toMatchObject([{ to: 'nami@example.test' }]);
  });

  it('ignore la casse et les espaces de l’adresse ajoutée', async () => {
    await invite('add', '  Nami@Example.TEST ');

    expect((await register(app, 'Nami')).status).toBe(200);
  });

  it('ignore la casse et les espaces de l’adresse saisie à l’inscription', async () => {
    await invite('add', 'nami@example.test');

    const res = await register(app, 'Nami').send({
      email: '  NAMI@Example.Test ',
    });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ user: { email: 'nami@example.test' } });
  });

  it('retirer une adresse empêche de s’inscrire, sans toucher au compte existant', async () => {
    await invite('add', 'nami@example.test');
    const { cookie } = await signUp(app, 'Nami');

    await invite('remove', ' NAMI@example.test ');

    expect((await register(app, 'Nami')).status).toBe(403);
    await request(app.getHttpServer())
      .get('/api/users/me')
      .set('Cookie', cookie)
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .set('Origin', WEB_ORIGIN)
      .send({ email: emailOf('Nami'), password: PASSWORD })
      .expect(200);
  });
});

// La page de confidentialité le promet : supprimer son compte efface aussi son invitation.
describe('suppression du compte d’une personne invitée', () => {
  const deleteAccount = (cookie: string, password: string) =>
    request(app.getHttpServer())
      .post('/api/auth/delete-user')
      .set('Origin', WEB_ORIGIN)
      .set('Cookie', cookie)
      .send({ password });

  it('retire son adresse de la liste, et pas celle des autres', async () => {
    await invite('add', 'nami@example.test');
    await invite('add', 'usopp@example.test');
    const { cookie } = await signUp(app, 'Nami');

    await deleteAccount(cookie, PASSWORD).expect(200);

    expect(await invite('list')).toBe('usopp@example.test');
  });

  it('garde l’invitation quand la suppression est refusée', async () => {
    await invite('add', 'nami@example.test');
    const { cookie } = await signUp(app, 'Nami');

    await deleteAccount(cookie, 'pas-le-bon-mot-de-passe').expect(400);

    expect(await invite('list')).toBe('nami@example.test');
  });
});

describe('commande invite', () => {
  it('liste les adresses invitées, une par ligne et dans l’ordre', async () => {
    await invite('add', 'usopp@example.test');
    await invite('add', 'nami@example.test');
    await invite('add', 'Nami@example.test');

    expect(await invite('list')).toBe('nami@example.test\nusopp@example.test');
  });

  it('dit que la liste est vide', async () => {
    expect(await invite('list')).toBe('Aucune adresse invitée');
  });

  it('signale le retrait d’une adresse qui n’était pas invitée', async () => {
    expect(await invite('remove', 'nami@example.test')).toBe(
      'nami@example.test n’était pas invitée',
    );
  });

  it.each([
    [[]],
    [['ajouter', 'nami@example.test']],
    [['add']],
    [['remove']],
    [['add', 'nami@example.test', 'usopp@example.test']],
    [['list', 'nami@example.test']],
  ])('rappelle l’usage sur %j, sans rien changer', async (args) => {
    await expect(invite(...args)).rejects.toThrow(
      'Usage : invite add|remove <adresse>, ou invite list',
    );
    expect(await invite('list')).toBe('Aucune adresse invitée');
  });

  // Une faute de frappe inviterait sinon une adresse qui ne pourra jamais s'inscrire.
  it.each(['nami', 'nami@', '@example.test', 'na mi@example.test'])(
    'refuse d’ajouter « %s »',
    async (address) => {
      await expect(invite('add', address)).rejects.toThrow(
        'Adresse e-mail invalide',
      );
      expect(await invite('list')).toBe('Aucune adresse invitée');
    },
  );
});
