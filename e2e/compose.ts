import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '..');

// Le projet et les fichiers Compose sont fixés par le script e2e:compose (package.json), dont la CI se sert aussi.
// Le projet est à part : ses volumes ne sont ni ceux du développement, ni ceux d'un essai de la stack de production.
export function compose(args: string, input?: string) {
  execSync(`npm run --silent e2e:compose -- ${args}`, { cwd: ROOT, input, stdio: ['pipe', 'inherit', 'inherit'] });
}
