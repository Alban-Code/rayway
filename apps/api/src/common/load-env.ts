const REQUIRED = [
  'DATABASE_URL',
  'BETTER_AUTH_SECRET',
  'BETTER_AUTH_URL',
  'WEB_ORIGIN',
  'IMAGE_STORAGE_PATH',
  'IMAGE_BASE_URL',
] as const;

// « invite » : seules les adresses de la liste peuvent créer un compte.
type SignUpMode = 'invite' | 'open';

type RequiredEnv = Record<(typeof REQUIRED)[number], string>;

export type Env = RequiredEnv & {
  TRUSTED_PROXY_HOPS: number;
  SIGNUP_MODE: SignUpMode;
  // Absente hors production quand rien n'est fourni : les e-mails sont alors écrits dans la console.
  mail?: { url: string; from: string };
};

function toOrigin(value: string): string {
  const url = URL.parse(value);
  if (url?.protocol !== 'http:' && url?.protocol !== 'https:') {
    throw new Error(`WEB_ORIGIN doit être une URL http ou https : ${value}`);
  }
  return url.origin;
}

// Facultative : à 0, l'en-tête X-Forwarded-For est ignoré et un client ne peut pas choisir son adresse.
function toProxyHops(value = '0'): number {
  if (!/^\d+$/.test(value)) {
    throw new Error(
      `TRUSTED_PROXY_HOPS doit être un entier positif : ${value}`,
    );
  }
  return Number(value);
}

// Facultative. Sans elle la production reste fermée, le développement ouvert.
function toSignUpMode(source: Record<string, string | undefined>): SignUpMode {
  const fallback = source.NODE_ENV === 'production' ? 'invite' : 'open';
  const value = source.SIGNUP_MODE ?? fallback;
  if (value !== 'invite' && value !== 'open') {
    throw new Error(`SIGNUP_MODE doit valoir invite ou open : ${value}`);
  }
  return value;
}

function toMail(source: Record<string, string | undefined>): Env['mail'] {
  const { SMTP_URL: url, MAIL_FROM: from, NODE_ENV } = source;
  if (!url && !from && NODE_ENV !== 'production') return undefined;
  if (url && from) return { url, from };
  const missing = [!url && 'SMTP_URL', !from && 'MAIL_FROM'].filter(Boolean);
  throw new Error(
    `Variables d’environnement manquantes : ${missing.join(', ')}`,
  );
}

// Les variables obligatoires n'ont pas de valeur par défaut : un oubli doit arrêter le démarrage, pas ouvrir l'API à une autre origine.
export function loadEnv(source: Record<string, string | undefined>): Env {
  const missing = REQUIRED.filter((name) => !source[name]);
  if (missing.length > 0) {
    throw new Error(
      `Variables d’environnement manquantes : ${missing.join(', ')}`,
    );
  }
  const env = Object.fromEntries(
    REQUIRED.map((n) => [n, source[n]]),
  ) as RequiredEnv;
  return {
    ...env,
    WEB_ORIGIN: toOrigin(env.WEB_ORIGIN),
    TRUSTED_PROXY_HOPS: toProxyHops(source.TRUSTED_PROXY_HOPS),
    SIGNUP_MODE: toSignUpMode(source),
    mail: toMail(source),
  };
}
