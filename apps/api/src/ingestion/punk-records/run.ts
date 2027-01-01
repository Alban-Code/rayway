// ─────────────────────────────────────────────────────────────────────────────
// Entrypoint : `npm run ingest:punk`, avec `-- --force` pour tout relire.
// ─────────────────────────────────────────────────────────────────────────────

import 'dotenv/config';
import { parseArgs } from 'node:util';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

import { ingest } from './ingest.js';

async function main(): Promise<void> {
  // Un argument inconnu arrête tout, plutôt que de lancer une ingestion ordinaire à la place.
  const { values } = parseArgs({ options: { force: { type: 'boolean' } } });
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
  const prisma = new PrismaClient({ adapter });

  try {
    if (!(await ingest(prisma, values))) process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  // log.error a déjà émis le détail. Ici on s'assure juste d'un exit code != 0.
  console.error(err);
  process.exit(1);
});
