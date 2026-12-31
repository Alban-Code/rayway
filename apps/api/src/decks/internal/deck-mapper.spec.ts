import { DeckDetailWithRelations } from './deck-include.js';
import { mapDeck, mapDeckDetail } from './deck-mapper.js';

const translation = (languageCode: string, name: string) => ({
  languageCode,
  name,
  effect: `effet ${languageCode}`,
  triggerEffect: null,
});

const types = [
  {
    type: {
      code: 'straw-hat-crew',
      translations: [{ languageCode: 'en', label: 'Straw Hat Crew' }],
    },
  },
];

// Carte traduite dans les seules langues données.
function variant(variantCode: string, ...languages: string[]) {
  return {
    variantCode,
    images: languages.map((languageCode) => ({
      languageCode,
      storageKey: `${languageCode}/${variantCode}.png`,
    })),
    card: {
      colors: ['Red'],
      attributes: [],
      types,
      translations: languages.map((l) => translation(l, `${variantCode} ${l}`)),
    },
  };
}

// Deck en français : Leader traduit, et une carte qui n'existe qu'en anglais mais dont la ligne est restée « fr ».
const deck = {
  languageCode: 'fr',
  leaderLanguageCode: 'fr',
  leaderVariant: variant('OP01-001', 'en', 'fr'),
  cards: [
    { languageCode: 'fr', quantity: 2, variant: variant('OP01-016', 'en') },
  ],
} as unknown as DeckDetailWithRelations;

describe('mapDeck', () => {
  it('annonce la langue du deck, distincte de celle de chaque carte', () => {
    const inEnglishLeader = { ...deck, leaderLanguageCode: 'en' };

    expect(mapDeck(inEnglishLeader)).toMatchObject({
      languageCode: 'fr',
      leader: { languageCode: 'en', name: 'OP01-001 en' },
    });
    expect(mapDeckDetail(inEnglishLeader).languageCode).toBe('fr');
  });
});

describe('mapDeckDetail', () => {
  it("sert en anglais les textes et l'image d'une carte absente de la langue de sa ligne", () => {
    const [card] = mapDeckDetail(deck).cards;

    expect(card.name).toBe('OP01-016 en');
    expect(card.effect).toBe('effet en');
    expect(card.types).toEqual([
      { code: 'straw-hat-crew', label: 'Straw Hat Crew' },
    ]);
    expect(card.variant.imageUrl).toMatch(/en\/OP01-016\.png$/);
    expect(card.variant.language).toBe('en');
  });
});
