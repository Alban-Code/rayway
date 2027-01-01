import { parsePacks } from './packs.js';

const pack = (id: string, label: string | null, title: string) => ({
  id,
  raw_title: title,
  title_parts: { label, prefix: null, title },
});

describe('parsePacks', () => {
  it("prend l'étiquette Bandai comme code du produit", () => {
    expect(
      parsePacks({ '569101': pack('569101', 'OP-01', 'ROMANCE DAWN') }),
    ).toEqual([{ packId: '569101', code: 'OP-01', name: 'ROMANCE DAWN' }]);
  });

  // Les identifiants diffèrent d'une langue à l'autre, pas leur terminaison.
  it.each([
    ['569801', 'OTHER'],
    ['622801', 'OTHER'],
    ['569901', 'PROMO'],
    ['622901', 'PROMO'],
  ])('donne au produit sans étiquette %s le code %s', (id, code) => {
    expect(parsePacks({ [id]: pack(id, null, 'Carte promo') })[0].code).toBe(
      code,
    );
  });

  it('décode les entités HTML des noms', () => {
    const [parsed] = parsePacks({
      '622801': pack('622801', null, 'Carte d&apos;autres produits'),
    });

    expect(parsed.name).toBe("Carte d'autres produits");
  });

  it("refuse un produit sans étiquette qu'il ne sait pas nommer", () => {
    expect(() =>
      parsePacks({ '569700': pack('569700', null, 'Mystère') }),
    ).toThrow('569700');
  });
});
