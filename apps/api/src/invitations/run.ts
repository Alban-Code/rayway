// Entrypoint : `npm run invite -- add|remove <adresse>` ou `npm run invite -- list`.
// En production : `npm run invite:prod -- …` (voir README.md).

import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { runInviteCommand } from './invitations.js';

async function main(): Promise<void> {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
  const prisma = new PrismaClient({ adapter });

  try {
    console.log(await runInviteCommand(prisma, process.argv.slice(2)));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
