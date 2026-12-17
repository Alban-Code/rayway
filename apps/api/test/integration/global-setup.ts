import { execSync } from 'node:child_process';
import type { TestProject } from 'vitest/node';
import { assertTestDatabase } from './test-database.js';

// Une fois par run : crée la base de test si elle n'existe pas, puis applique les migrations en attente.
export default function setup(project: TestProject) {
  const url = assertTestDatabase(project.config.env.DATABASE_URL);
  try {
    execSync('npx prisma migrate deploy', {
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'pipe',
    });
  } catch (err) {
    const { stdout, stderr } = err as { stdout?: Buffer; stderr?: Buffer };
    throw new Error(
      'Impossible de migrer la base de test. Postgres est-il démarré (docker compose up -d --wait db) ?\n' +
        `${stdout?.toString() ?? ''}${stderr?.toString() ?? ''}`,
    );
  }
}
