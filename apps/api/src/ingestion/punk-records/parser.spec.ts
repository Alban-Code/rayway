import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCardFile } from './parser.js';

describe('parseCardFile', () => {
  let dir: string;

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'parser-'));
  });

  afterAll(async () => {
    await rm(dir, { recursive: true });
  });

  async function parse(overrides: object = {}) {
    const file = join(dir, 'card.json');
    await writeFile(
      file,
      JSON.stringify({
        id: 'OP01-016_p9',
        pack_id: '569901',
        name: 'Nami',
        rarity: 'Rare',
        category: 'Character',
        img_full_url: 'https://en.onepiece-cardgame.com/OP01-016_p9.png',
        colors: ['Red'],
        cost: 1,
        attributes: ['Special'],
        power: 2000,
        counter: 1000,
        types: [],
        effect: null,
        trigger: null,
        ...overrides,
      }),
    );
    return (await parseCardFile(file, 'en')).variants[0];
  }

  it("lit le bloc de l'illustration, qui peut manquer", async () => {
    expect((await parse({ block_number: 4 })).block).toBe(4);
    expect((await parse({ block_number: null })).block).toBeNull();
    expect((await parse()).block).toBeNull();
  });

  it.each(['../../dist/src/main', 'OP01-016/..', ''])(
    "refuse l'identifiant « %s », qui sortirait du dossier d'images",
    async (id) => {
      await expect(parse({ id })).rejects.toThrow('Unexpected card id');
    },
  );

  it.each([
    'http://en.onepiece-cardgame.com/a.png',
    'https://169.254.169.254/latest/meta-data',
    'https://onepiece-cardgame.com.pirate.test/a.png',
    'https://faux-onepiece-cardgame.com/a.png',
    'file:///etc/passwd',
    'pas une adresse',
  ])("refuse l'image %s, hors du site officiel", async (img_full_url) => {
    await expect(parse({ img_full_url })).rejects.toThrow(
      'Unexpected image URL',
    );
  });
});
