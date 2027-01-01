import type { Mail } from './mailer.js';

type Text = { subject: string; body: (url: string) => string };

// Chaque langue de l'interface du front a ses trois messages.
const TEXTS = {
  en: {
    verification: {
      subject: 'Confirm your email address',
      body: (url) =>
        `To activate your Rayway account, open this link:\n${url}\n\nIt is valid for one hour. If you did not create an account, ignore this message.`,
    },
    resetPassword: {
      subject: 'Reset your password',
      body: (url) =>
        `To choose a new password, open this link:\n${url}\n\nIt is valid for one hour. If you did not ask for it, ignore this message: your password stays the same.`,
    },
    accountExists: {
      subject: 'You already have an account',
      body: (url) =>
        `Someone, maybe you, tried to create a Rayway account with this address, which already has one. To sign in or recover your password:\n${url}\n\nIf it was not you, ignore this message.`,
    },
  },
  fr: {
    verification: {
      subject: 'Confirmez votre adresse e-mail',
      body: (url) =>
        `Pour activer votre compte Rayway, ouvrez ce lien :\n${url}\n\nIl reste valable une heure. Si vous n'avez pas créé de compte, ignorez ce message.`,
    },
    resetPassword: {
      subject: 'Réinitialisez votre mot de passe',
      body: (url) =>
        `Pour choisir un nouveau mot de passe, ouvrez ce lien :\n${url}\n\nIl reste valable une heure. Si vous n'avez rien demandé, ignorez ce message : votre mot de passe ne change pas.`,
    },
    accountExists: {
      subject: 'Vous avez déjà un compte',
      body: (url) =>
        `Quelqu'un, peut-être vous, a voulu créer un compte Rayway avec cette adresse, qui en a déjà un. Pour vous connecter ou retrouver votre mot de passe :\n${url}\n\nSi ce n'était pas vous, ignorez ce message.`,
    },
  },
} satisfies Record<string, Record<string, Text>>;

export type MailKind = keyof (typeof TEXTS)['en'];

// Le front envoie la langue de son interface dans Accept-Language.
export function writeMail(
  kind: MailKind,
  to: string,
  url: string,
  request?: Request,
): Mail {
  const french = request?.headers.get('accept-language')?.startsWith('fr');
  const { subject, body } = TEXTS[french ? 'fr' : 'en'][kind];
  return { to, subject, text: body(url) };
}
