import { mapCard } from './card-mapper.js';
import { CardWithRelations } from './card-include.js';

process.env.IMAGE_BASE_URL = 'http://img';

const texts = {
  en: {
    name: 'Roronoa Zoro',
    effect: '[Rush]',
    triggerEffect: 'Draw 1 card.',
    type: 'Supernovas',
  },
  fr: {
    name: 'Roronoa Zoro (fr)',
    effect: '[Initiative]',
    triggerEffect: 'Piochez 1 carte.',
    type: 'Les Supernovas',
  },
};
type Lang = keyof typeof texts;

// Une carte de la base, telle que chargée pour une demande en français.
function card(opts: {
  translations: Lang[];
  variants: Record<string, Lang[]>;
}): CardWithRelations {
  return {
    code: 'OP01-025',
    category: 'Character',
    colors: ['Red'],
    cost: 3,
    power: 5000,
    counterAmount: null,
    life: null,
    attributes: ['Slash'],
    rarity: 'SR',
    set: { code: 'OP01' },
    block: 2,
    legalities: [],
    banPairsAsA: [],
    banPairsAsB: [],
    translations: opts.translations.map((l) => ({
      languageCode: l,
      name: texts[l].name,
      effect: texts[l].effect,
      triggerEffect: texts[l].triggerEffect,
    })),
    types: [
      {
        type: {
          code: 'supernovas',
          translations: (['en', 'fr'] as const).map((l) => ({
            languageCode: l,
            label: texts[l].type,
          })),
        },
      },
    ],
    variants: Object.entries(opts.variants).map(([variantCode, langs]) => ({
      variantCode,
      variantType: 'Regular',
      isPromo: false,
      isStarter: false,
      images: langs.map((l) => ({
        languageCode: l,
        storageKey: `${l}/${variantCode}.png`,
      })),
    })),
  } as unknown as CardWithRelations;
}

describe('mapCard', () => {
  it('sert la carte en français quand elle existe en français', () => {
    const result = mapCard(
      card({
        translations: ['en', 'fr'],
        variants: { 'OP01-025': ['en', 'fr'] },
      }),
      'fr',
    );

    expect(result).toMatchObject({
      language: 'fr',
      name: 'Roronoa Zoro (fr)',
      effect: '[Initiative]',
    });
    expect(result.variants).toMatchObject([
      { language: 'fr', imageUrl: 'http://img/fr/OP01-025.png' },
    ]);
  });

  it('sert une carte sans image française entièrement en anglais', () => {
    const result = mapCard(
      card({ translations: ['en', 'fr'], variants: { 'OP01-025': ['en'] } }),
      'fr',
    );

    expect(result).toMatchObject({
      language: 'en',
      name: 'Roronoa Zoro',
      effect: '[Rush]',
      triggerEffect: 'Draw 1 card.',
      types: [{ code: 'supernovas', label: 'Supernovas' }],
    });
    expect(result.variants).toMatchObject([
      { language: 'en', imageUrl: 'http://img/en/OP01-025.png' },
    ]);
  });

  it("replie sur l'anglais illustration par illustration", () => {
    const result = mapCard(
      card({
        translations: ['en', 'fr'],
        variants: { 'OP01-025': ['en', 'fr'], 'OP01-025_p1': ['en'] },
      }),
      'fr',
    );

    expect(result.language).toBe('fr');
    expect(result.variants).toMatchObject([
      {
        variantCode: 'OP01-025',
        language: 'fr',
        imageUrl: 'http://img/fr/OP01-025.png',
      },
      {
        variantCode: 'OP01-025_p1',
        language: 'en',
        imageUrl: 'http://img/en/OP01-025_p1.png',
      },
    ]);
  });

  it('sert les textes anglais quand la traduction française manque', () => {
    const result = mapCard(
      card({ translations: ['en'], variants: { 'OP01-025': ['en', 'fr'] } }),
      'fr',
    );

    expect(result).toMatchObject({ language: 'en', name: 'Roronoa Zoro' });
    expect(result.types).toEqual([{ code: 'supernovas', label: 'Supernovas' }]);
  });

  it('écarte une illustration sans image ni en français ni en anglais', () => {
    const result = mapCard(
      card({
        translations: ['en', 'fr'],
        variants: { 'OP01-025': ['fr'], 'OP01-025_p1': [] },
      }),
      'fr',
    );

    expect(result.variants.map((v) => v.variantCode)).toEqual(['OP01-025']);
  });
});
