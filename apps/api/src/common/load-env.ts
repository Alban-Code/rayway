const REQUIRED = [
  'DATABASE_URL',
  'BETTER_AUTH_SECRET',
  'BETTER_AUTH_URL',
  'WEB_ORIGIN',
  'IMAGE_STORAGE_PATH',
  'IMAGE_BASE_URL',
] as const;

export type Env = Record<(typeof REQUIRED)[number], string>;

function toOrigin(value: string): string {
  const url = URL.parse(value);
  if (url?.protocol !== 'http:' && url?.protocol !== 'https:') {
    throw new Error(`WEB_ORIGIN doit être une URL http ou https : ${value}`);
  }
  return url.origin;
}

// Sans valeur par défaut : un oubli doit arrêter le démarrage, pas ouvrir l'API à une autre origine.
export function loadEnv(source: Record<string, string | undefined>): Env {
  const missing = REQUIRED.filter((name) => !source[name]);
  if (missing.length > 0) {
    throw new Error(
      `Variables d’environnement manquantes : ${missing.join(', ')}`,
    );
  }
  const env = Object.fromEntries(REQUIRED.map((n) => [n, source[n]])) as Env;
  return { ...env, WEB_ORIGIN: toOrigin(env.WEB_ORIGIN) };
}
