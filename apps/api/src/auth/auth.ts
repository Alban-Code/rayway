import { CLIENT_IP_HEADER } from '../common/client-ip.js';
import { env } from '../common/env.js';
import { MAX_EMAIL, MAX_USER_NAME } from '../common/limits.js';
import { isInvited, removeInvitation } from '../invitations/invitations.js';
import { sendMail } from '../mail/mailer.js';
import { writeMail } from '../mail/messages.js';
import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

// La page d'arrivée du lien est fixée ici, quel que soit l'appel qui a déclenché l'envoi.
function landingOnWeb(url: string): string {
  const link = new URL(url);
  link.searchParams.set('callbackURL', `${env.WEB_ORIGIN}/verify-email`);
  return link.href;
}

// Better Auth ouvre toutes ses routes. Celles que le front n'appelle pas sont fermées : la plupart
// serviraient surtout à qui a volé une session (essayer des mots de passe, lister les appareils).
// Une page qui en a besoin la retire d'ici ; test/integration/access.test.ts tient la liste ouverte.
const CLOSED_PATHS = [
  '/account-info',
  '/change-email',
  '/change-password',
  '/delete-user/callback',
  '/get-access-token',
  '/link-social',
  '/list-accounts',
  '/list-sessions',
  '/refresh-token',
  '/revoke-other-sessions',
  '/revoke-session',
  '/revoke-sessions',
  '/sign-in/social',
  '/unlink-account',
  '/update-session',
  '/update-user',
  '/verify-password',
];

// Better Auth ne borne ni le nom ni l'adresse, et prend n'importe quel texte pour `image`, inutilisé ici.
function isSignUpAcceptable(body: Record<string, unknown>): boolean {
  const fits = (value: unknown, max: number) =>
    typeof value === 'string' && value.length <= max && !value.includes('\0');
  return (
    fits(body.name, MAX_USER_NAME) &&
    fits(body.email, MAX_EMAIL) &&
    body.image === undefined
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  // Aucun envoi n'est attendu : le temps de réponse dirait si l'adresse a un compte.
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    // Qui a dû changer son mot de passe ne veut plus des sessions ouvertes avec l'ancien.
    revokeSessionsOnPasswordReset: true,
    // Le lien de réinitialisation prouve l'adresse autant que celui de vérification.
    onPasswordReset: async ({ user }) => {
      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true },
      });
    },
    sendResetPassword: ({ user, url }, request) => {
      sendMail(writeMail('resetPassword', user.email, url, request));
      return Promise.resolve();
    },
    // L'inscription répond comme pour un compte neuf : seul le titulaire apprend que le compte existe.
    onExistingUserSignUp: ({ user }, request) => {
      sendMail(
        writeMail(
          'accountExists',
          user.email,
          `${env.WEB_ORIGIN}/sign-in`,
          request,
        ),
      );
      return Promise.resolve();
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }, request) => {
      sendMail(
        writeMail('verification', user.email, landingOnWeb(url), request),
      );
      return Promise.resolve();
    },
  },
  // Les sessions et les decks partent avec le compte : les clés étrangères les effacent en cascade.
  user: {
    deleteUser: {
      enabled: true,
      // L'invitation n'est liée au compte par aucune clé. Effacée avant lui, une fois le mot de passe
      // vérifié : un échec garde le compte, et la personne recommence.
      beforeDelete: async ({ email }) => {
        await removeInvitation(prisma, email);
      },
    },
  },
  disabledPaths: CLOSED_PATHS,
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body ?? {}) as Record<string, unknown>;
      // Sans mot de passe, Better Auth se contenterait d'une session de moins d'un jour.
      if (ctx.path === '/delete-user' && !body.password) {
        throw APIError.from('BAD_REQUEST', {
          code: 'INVALID_PASSWORD',
          message: 'Invalid password',
        });
      }
      if (ctx.path === '/sign-up/email') {
        if (!isSignUpAcceptable(body)) {
          throw APIError.from('BAD_REQUEST', {
            code: 'INVALID_PROFILE',
            message: 'Invalid profile',
          });
        }
        if (env.SIGNUP_MODE === 'invite') {
          const email = body.email as string;
          // Le refus dit si une adresse est invitée : c'est accepté (docs/securite.md).
          if (!(await isInvited(prisma, email))) {
            throw APIError.from('FORBIDDEN', {
              code: 'SIGNUP_INVITE_ONLY',
              message: 'Sign-ups are by invitation only',
            });
          }
          // Better Auth rejetterait les espaces autour de l'adresse, dont la liste ne tient pas compte.
          return { context: { body: { ...body, email: email.trim() } } };
        }
      }
    }),
  },
  // Qui tient une session ouverte ne doit pas pouvoir essayer des mots de passe à volonté.
  rateLimit: { customRules: { '/delete-user': { window: 10, max: 3 } } },
  trustedOrigins: [env.WEB_ORIGIN],
  advanced: {
    // Déjà la valeur en prod. Explicite, car Better Auth coupe la vérification quand il détecte NODE_ENV=test.
    disableOriginCheck: false,
    // La limite de débit se compte par adresse : jamais sur un en-tête que le client a pu écrire.
    ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
  },
});
