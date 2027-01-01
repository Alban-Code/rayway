import type { PrismaClient } from '../../src/generated/prisma/client.js';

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

export async function truncateAllTables(prisma: PrismaClient) {
  // La liste est lue dans Postgres : une nouvelle table du schéma sera vidée sans toucher à ce fichier.
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
        SELECT tablename FROM pg_tables
        WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  const list = tables.map((t) => `"${t.tablename}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} CASCADE`);
}
