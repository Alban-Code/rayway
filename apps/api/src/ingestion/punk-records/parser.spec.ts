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

  async function parse(block_number?: number | null) {
    const file = join(dir, 'card.json');
    await writeFile(
      file,
      JSON.stringify({
        id: 'OP01-016_p9',
        pack_id: '569901',
        name: 'Nami',
        rarity: 'Rare',
        category: 'Character',
        img_full_url: 'https://example.test/OP01-016_p9.png',
        colors: ['Red'],
        cost: 1,
        attributes: ['Special'],
        power: 2000,
        counter: 1000,
        types: [],
        effect: null,
        trigger: null,
        block_number,
      }),
    );
    return (await parseCardFile(file, 'en')).variants[0].block;
  }

  it("lit le bloc de l'illustration, qui peut manquer", async () => {
    expect(await parse(4)).toBe(4);
    expect(await parse(null)).toBeNull();
    expect(await parse()).toBeNull();
  });
});
