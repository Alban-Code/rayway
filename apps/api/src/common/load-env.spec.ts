import { loadEnv } from './load-env.js';

const complet = {
  DATABASE_URL: 'postgresql://u:p@db:5432/rayway',
  BETTER_AUTH_SECRET: 'un-secret-de-test-sans-aucune-valeur',
  BETTER_AUTH_URL: 'https://rayway.example',
  WEB_ORIGIN: 'https://rayway.example',
  IMAGE_STORAGE_PATH: 'storage',
  IMAGE_BASE_URL: 'https://rayway.example/images',
};

describe('configuration par variables d’environnement', () => {
  it('rend les valeurs quand tout est fourni', () => {
    expect(loadEnv(complet)).toEqual({
      ...complet,
      TRUSTED_PROXY_HOPS: 0,
      SIGNUP_MODE: 'open',
    });
  });

  it('nomme toutes les variables absentes ou vides', () => {
    const source = { ...complet, WEB_ORIGIN: undefined, DATABASE_URL: '' };

    expect(() => loadEnv(source)).toThrow(
      'Variables d’environnement manquantes : DATABASE_URL, WEB_ORIGIN',
    );
  });

  // Le navigateur envoie « https://hote », sans barre finale : la comparaison est exacte.
  it("réduit WEB_ORIGIN à l'origine", () => {
    const source = { ...complet, WEB_ORIGIN: 'https://rayway.example/' };

    expect(loadEnv(source).WEB_ORIGIN).toBe('https://rayway.example');
  });

  // Sans schéma, URL rend l'origine « null », que CORS autoriserait telle quelle.
  it.each(['localhost:5173', 'rayway.example', 'ftp://rayway.example'])(
    'refuse WEB_ORIGIN=%s en nommant la variable',
    (value) => {
      expect(() => loadEnv({ ...complet, WEB_ORIGIN: value })).toThrow(
        'WEB_ORIGIN doit être une URL http ou https',
      );
    },
  );

  it.each(['true', '-1', '1.5', ''])(
    'refuse TRUSTED_PROXY_HOPS=%s en nommant la variable',
    (value) => {
      expect(() => loadEnv({ ...complet, TRUSTED_PROXY_HOPS: value })).toThrow(
        'TRUSTED_PROXY_HOPS doit être un entier positif',
      );
    },
  );

  const smtp = {
    SMTP_URL: 'smtps://cle:secret@smtp.example:465',
    MAIL_FROM: 'Rayway <ne-pas-repondre@rayway.example>',
  };

  it('rend la configuration d’envoi d’e-mails quand elle est fournie', () => {
    expect(loadEnv({ ...complet, ...smtp }).mail).toEqual({
      url: smtp.SMTP_URL,
      from: smtp.MAIL_FROM,
    });
  });

  it('se passe d’envoi d’e-mails hors production', () => {
    expect(loadEnv(complet).mail).toBeUndefined();
  });

  // Sans envoi, plus personne ne pourrait vérifier son adresse, donc se connecter.
  it('exige l’envoi d’e-mails en production', () => {
    expect(() => loadEnv({ ...complet, NODE_ENV: 'production' })).toThrow(
      'Variables d’environnement manquantes : SMTP_URL, MAIL_FROM',
    );
  });

  it.each(['SMTP_URL', 'MAIL_FROM'] as const)(
    'refuse une configuration d’envoi réduite à %s',
    (name) => {
      expect(() => loadEnv({ ...complet, [name]: smtp[name] })).toThrow(
        'Variables d’environnement manquantes',
      );
    },
  );

  it('réserve l’inscription aux adresses invitées en production', () => {
    const source = { ...complet, ...smtp, NODE_ENV: 'production' };

    expect(loadEnv(source).SIGNUP_MODE).toBe('invite');
  });

  it.each([
    ['open', 'production'],
    ['invite', 'development'],
  ])('suit SIGNUP_MODE=%s quel que soit NODE_ENV (%s)', (mode, nodeEnv) => {
    const source = {
      ...complet,
      ...smtp,
      NODE_ENV: nodeEnv,
      SIGNUP_MODE: mode,
    };

    expect(loadEnv(source).SIGNUP_MODE).toBe(mode);
  });

  // Une faute de frappe ne doit pas ouvrir l'inscription à tout le monde.
  it.each(['', 'ouvert', 'OPEN', 'true'])(
    'refuse SIGNUP_MODE=%s en nommant la variable',
    (value) => {
      expect(() => loadEnv({ ...complet, SIGNUP_MODE: value })).toThrow(
        'SIGNUP_MODE doit valoir invite ou open',
      );
    },
  );
});
