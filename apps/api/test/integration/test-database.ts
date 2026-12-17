// Les tests vident la base : on refuse de toucher à une base qui ne s'annonce pas comme une base de test.
export function assertTestDatabase(url: string | undefined): string {
  const name = url ? new URL(url).pathname.slice(1) : '';
  if (!url || !name.endsWith('_test')) {
    throw new Error(
      `Refus de lancer les tests d'intégration sur la base "${name}" : son nom doit finir par _test.`,
    );
  }
  return url;
}
