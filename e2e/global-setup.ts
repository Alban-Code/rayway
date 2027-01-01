import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '..');

// Le projet et les fichiers Compose sont fixés par le script e2e:compose (package.json), dont la CI se sert aussi.
// Le projet est à part : ses volumes ne sont ni ceux du développement, ni ceux d'un essai de la stack de production.
function compose(args: string, input?: string) {
  execSync(`npm run --silent e2e:compose -- ${args}`, { cwd: ROOT, input, stdio: ['pipe', 'inherit', 'inherit'] });
}

function startStack() {
  // Base et volumes neufs à chaque lancement.
  compose('down --volumes --remove-orphans');
  compose('up --build --detach --wait');
  compose('run --rm -T api npm run migrate:prod');

  // Un petit jeu de cartes à la place de l'ingestion, qui dépend de punk-records et des sites d'images.
  compose(
    'exec -T db psql --set ON_ERROR_STOP=1 --quiet --username rayway --dbname onepiecetcg-db',
    readFileSync(resolve(__dirname, 'fixtures/catalog.sql'), 'utf8'),
  );
  compose('cp e2e/fixtures/card.png api:/data/images/card.png');
}

// En CI, la machine est jetée après le job, et les journaux des conteneurs doivent survivre à un échec.
function stopStack() {
  if (!process.env.CI && !process.env.E2E_KEEP_STACK) compose('down --volumes');
}

export default function globalSetup() {
  try {
    startStack();
  } catch (error) {
    // Playwright n'appelle pas l'arrêt d'une préparation ratée : les ports resteraient pris.
    stopStack();
    throw error;
  }
  return stopStack;
}
