import { CardQueryDto } from '../dto/card-query.dto.js';
import { buildCardWhere, servedTranslationWhere } from './card-where.js';
import { standardBlocks } from './standard-blocks.js';

// L'évaluateur parcourt des filtres Prisma de forme quelconque : le typer n'apporterait rien au test.
/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
// Évalue en mémoire le sous-ensemble des filtres Prisma utilisé ici, pour tester
// quelles cartes sont retenues plutôt que la forme de la requête.
function matches(value: any, filter: any): boolean {
  if (filter === null || typeof filter !== 'object') return value === filter;
  return Object.entries<any>(filter).every(([key, expected]) => {
    switch (key) {
      case 'AND':
        return [expected].flat().every((f) => matches(value, f));
      case 'OR':
        return expected.some((f: any) => matches(value, f));
      case 'NOT':
        return ![expected].flat().some((f) => matches(value, f));
      case 'some':
        return value.some((v: any) => matches(v, expected));
      case 'in':
        return expected.includes(value);
      case 'has':
        return value.includes(expected);
      case 'hasSome':
        return expected.some((e: any) => value.includes(e));
      case 'contains':
        return !!value && value.toLowerCase().includes(expected.toLowerCase());
      case 'mode':
        return true;
      default:
        return matches(value[key], expected);
    }
  });
}

/* eslint-enable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */

function card(
  code: string,
  opts: {
    names: Record<string, string>;
    images: string[];
    colors?: string[];
    counter?: number | null;
    category?: string;
  },
) {
  return {
    code,
    category: opts.category ?? 'Character',
    colors: opts.colors ?? ['Red'],
    counterAmount: opts.counter ?? null,
    translations: Object.entries(opts.names).map(([languageCode, name]) => ({
      languageCode,
      name,
      effect: null,
    })),
    variants: [
      { images: opts.images.map((languageCode) => ({ languageCode })) },
    ],
  };
}

const cards = [
  card('BOTH', {
    names: { en: 'Straw Sword', fr: 'Sabre de paille' },
    images: ['en', 'fr'],
    counter: 1000,
  }),
  card('EN_ONLY', { names: { en: 'Gum Pistol' }, images: ['en'] }),
  // Traduite mais sans image française : servie en anglais, donc cherchée en anglais.
  card('NO_FR_IMAGE', {
    names: { en: 'Iron Fist', fr: 'Poing de fer' },
    images: ['en'],
    colors: ['Blue'],
    counter: 2000,
  }),
  card('JA_ONLY', { names: { ja: '麦わら' }, images: ['ja'] }),
];

function find(query: Partial<CardQueryDto>): string[] {
  const where = buildCardWhere({ lang: 'fr', ...query });
  return cards.filter((c) => matches(c, where)).map((c) => c.code);
}

describe('buildCardWhere', () => {
  it("liste en français les cartes françaises et les cartes en repli sur l'anglais", () => {
    expect(find({})).toEqual(['BOTH', 'EN_ONLY', 'NO_FR_IMAGE']);
  });

  it('trouve une carte en repli par son nom anglais', () => {
    expect(find({ q: 'pistol' })).toEqual(['EN_ONLY']);
    expect(find({ q: 'iron' })).toEqual(['NO_FR_IMAGE']);
    expect(find({ q: 'poing' })).toEqual([]);
  });

  it('ne cherche une carte française que par son nom français', () => {
    expect(find({ q: 'sabre' })).toEqual(['BOTH']);
    expect(find({ q: 'straw' })).toEqual([]);
  });

  it('applique les noms exacts et les exclusions aux noms servis', () => {
    expect(find({ names: ['Gum Pistol', 'Sabre de paille'] })).toEqual([
      'BOTH',
      'EN_ONLY',
    ]);
    expect(find({ excludeNames: ['Gum Pistol'] })).toEqual([
      'BOTH',
      'NO_FR_IMAGE',
    ]);
  });

  // Un effet resté en anglais sur une page en français cite des noms anglais.
  it("reconnaît aussi le nom anglais d'une carte dans les noms exacts et les exclusions", () => {
    expect(find({ names: ['Straw Sword'] })).toEqual(['BOTH']);
    expect(find({ excludeNames: ['Straw Sword'] })).toEqual([
      'EN_ONLY',
      'NO_FR_IMAGE',
    ]);
  });

  it('combine la recherche avec les filtres de couleur et de counter', () => {
    expect(find({ q: 'i', colors: ['Blue'] })).toEqual(['NO_FR_IMAGE']);
    expect(find({ counters: [0, 2000] })).toEqual(['EN_ONLY', 'NO_FR_IMAGE']);
    expect(find({ q: 'pistol', counters: [2000] })).toEqual([]);
  });

  it("retient les cartes de l'une des catégories demandées", () => {
    const deck = [
      card('LEADER', {
        names: { en: 'Luffy' },
        images: ['en'],
        category: 'Leader',
      }),
      card('CHARACTER', {
        names: { en: 'Zoro' },
        images: ['en'],
        category: 'Character',
      }),
      card('EVENT', {
        names: { en: 'Gum Pistol' },
        images: ['en'],
        category: 'Event',
      }),
    ];
    const where = buildCardWhere({
      lang: 'en',
      category: ['Character', 'Event'],
    });

    expect(deck.filter((c) => matches(c, where)).map((c) => c.code)).toEqual([
      'CHARACTER',
      'EVENT',
    ]);
  });

  it('change la fenêtre Standard au 1er avril', () => {
    expect(standardBlocks(new Date('2027-03-31T23:00:00Z'))).toEqual([
      2, 3, 4, 5,
    ]);
    expect(standardBlocks(new Date('2027-04-01T00:00:00Z'))).toEqual([
      3, 4, 5, 6,
    ]);
  });

  it('ne reconnaît que les noms servis parmi les lignes de traduction', () => {
    const rows = cards.flatMap((c) =>
      c.translations.map((t) => ({ ...t, card: c })),
    );
    const served = rows.filter((r) => matches(r, servedTranslationWhere('fr')));

    expect(served.map((r) => r.name)).toEqual([
      'Sabre de paille',
      'Gum Pistol',
      'Iron Fist',
    ]);
  });

  it("cherche uniquement en anglais quand l'anglais est demandé", () => {
    expect(find({ lang: 'en', q: 'straw' })).toEqual(['BOTH']);
    expect(find({ lang: 'en', q: 'sabre' })).toEqual([]);
  });
});
