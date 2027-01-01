import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/generated/prisma/client.js';
import { assertTestDatabase, truncateAllTables } from './test-database.js';

// Le dépôt des cartes est remplacé par un dépôt git local, et le réseau par `serve`.
const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: assertTestDatabase(process.env.DATABASE_URL),
  }),
});

const IMAGES = ['en/ST01-001.png', 'fr/ST01-001.png'];

let root: string;
let storage: string;
let ingest: (typeof import('../../src/ingestion/punk-records/ingest.js'))['ingest'];

const serve = (url: string) =>
  Promise.resolve(
    url.endsWith('.png')
      ? new Response(`image de ${url}`)
      : new Response('<main>Maintenance</main>'),
  );

async function writeJson(path: string, content: unknown) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(content));
}

async function createCardRepo(repo: string) {
  for (const [folder, lang] of [
    ['english', 'en'],
    ['french', 'fr'],
  ]) {
    await writeJson(join(repo, folder, 'packs.json'), {
      '569001': { title_parts: { label: 'ST-01', title: 'Starter' } },
    });
    await writeJson(join(repo, folder, 'cards', '569001', 'ST01-001.json'), {
      id: 'ST01-001',
      pack_id: '569001',
      name: `Luffy (${lang})`,
      rarity: 'Leader',
      category: 'Leader',
      img_full_url: `https://${lang}.onepiece-cardgame.com/ST01-001.png`,
      colors: ['Red'],
      cost: 5,
      attributes: ['Strike'],
      power: 5000,
      counter: null,
      types: ['Straw Hat Crew'],
      effect: null,
      trigger: null,
    });
  }
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: repo, stdio: 'pipe' });
  git('init', '--initial-branch=main');
  git('add', '.');
  git(
    '-c',
    'user.name=test',
    '-c',
    'user.email=test@rayway.test',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '-m',
    'cartes',
  );
}

const storedImages = () =>
  IMAGES.filter((key) => existsSync(join(storage, key)));

describe('ingestion du catalogue', () => {
  beforeEach(async () => {
    // Après le catalogue d'exemple de setup.ts : ces tests partent d'une base vide.
    await truncateAllTables(prisma);
    root = await mkdtemp(join(tmpdir(), 'rayway-ingestion-'));
    storage = join(root, 'images');
    await createCardRepo(join(root, 'source'));

    // Lues à l'import de l'ingestion.
    vi.stubEnv('PUNK_REPO_URL', join(root, 'source'));
    vi.stubEnv('PUNK_CLONE_DIR', join(root, 'clone'));
    vi.stubEnv('IMAGE_STORAGE_PATH', storage);
    vi.stubGlobal('fetch', serve);
    vi.resetModules();
    ({ ingest } = await import('../../src/ingestion/punk-records/ingest.js'));
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    await rm(root, { recursive: true, force: true });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('remplit une base vide, images comprises', async () => {
    await ingest(prisma);

    const cards = await prisma.card.findMany({ include: { variants: true } });
    expect(cards.map((c) => c.code)).toEqual(['ST01-001']);
    expect(storedImages()).toEqual(IMAGES);
  });

  it('ne relit rien tant que le dépôt des cartes n’a pas changé', async () => {
    await ingest(prisma);
    await rm(storage, { recursive: true });

    await ingest(prisma);

    expect(storedImages()).toEqual([]);
  });

  it('retélécharge les images perdues quand l’ingestion est forcée', async () => {
    await ingest(prisma);
    await rm(storage, { recursive: true });

    await ingest(prisma, { force: true });

    expect(storedImages()).toEqual(IMAGES);
  });

  it('ne garde pas une image dont le téléchargement a été coupé', async () => {
    const cut = (url: string) =>
      url.endsWith('.png')
        ? Promise.resolve(
            new Response(
              new ReadableStream({
                start(body) {
                  body.enqueue(new TextEncoder().encode('ima'));
                  body.error(new Error('connexion coupée'));
                },
              }),
            ),
          )
        : serve(url);
    vi.stubGlobal('fetch', cut);

    await ingest(prisma);

    expect(storedImages()).toEqual([]);
  });
});
