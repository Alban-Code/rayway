import { readFile } from 'node:fs/promises';

// `<langue>/packs.json` : les produits Bandai, indexés par `pack_id` (propre à chaque langue).
export type PunkPacks = Record<
  string,
  { title_parts: { label: string | null; title: string } }
>;

export interface NormalizedProduct {
  packId: string;
  code: string; // "OP-01", "PROMO"… le même dans toutes les langues
  name: string;
}

// Les produits sans étiquette, reconnus à la fin de leur `pack_id`.
const UNLABELLED_CODES: Record<string, string> = {
  '801': 'OTHER',
  '901': 'PROMO',
};

const ENTITIES: Record<string, string> = {
  '&apos;': "'",
  '&#039;': "'",
  '&quot;': '"',
  '&amp;': '&',
};

export function parsePacks(packs: PunkPacks): NormalizedProduct[] {
  return Object.entries(packs).map(([packId, { title_parts }]) => {
    const code = title_parts.label ?? UNLABELLED_CODES[packId.slice(-3)];
    if (!code) {
      throw new Error(`Pack ${packId} has no label and no known code.`);
    }
    const name = title_parts.title.replace(
      /&(apos|#039|quot|amp);/g,
      (entity) => ENTITIES[entity],
    );
    return { packId, code, name };
  });
}

export async function readPacksFile(
  filePath: string,
): Promise<NormalizedProduct[]> {
  return parsePacks(JSON.parse(await readFile(filePath, 'utf-8')) as PunkPacks);
}
