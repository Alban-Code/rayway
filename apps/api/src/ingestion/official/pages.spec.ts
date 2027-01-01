import { parseBlockPage, parseRestrictionPage } from './pages.js';

// Extraits réduits des deux pages officielles : mêmes titres, mêmes blocs, mêmes liens.
const link = (code: string) =>
  `<li>・<a href="https://en.onepiece-cardgame.com/cardlist/?search=true&amp;freewords=${code}">${code} Nom</a></li>`;

const frame = (...codes: string[]) =>
  `<div class="editor_row"><div class="bgFrame"><ul>${codes.map(link).join('')}</ul></div></div>`;

function restrictionPage({
  banned = frame('OP06-047', 'ST10-001'),
  pairs = frame('OP11-040', 'OP11-067') + frame('OP11-040', 'OP08-069'),
} = {}) {
  return `<main>
    <h3>Banned/Restricted Cards effective from November 27, 2026</h3>
    <h4>Banned Pair Cards</h4>
    <div class="bgFrame"><a href="/cardlist/?search=true&amp;freewords=OP99-001">annonce</a></div>
    <h3>Cards with Active Restrictions</h3>
    <h4>Banned Cards</h4><p>The following card(s) cannot be included in any deck.</p>
    ${banned}
    <h4>Restricted Cards</h4><p>There are currently no cards in this category.</p>
    <h4>Banned Pair Cards</h4><p>Card A and Card B cannot be included in the same deck.</p>
    ${pairs}
    <a href="/news/restriction-archive.html">History</a>
  </main>
  <footer><ul><li><a href="/news/">NEWS</a></li></ul></footer>`;
}

function blockPage({
  permitted = frame('EB01-006', 'OP18-031'),
  blockFour = frame('OP01-039', 'ST06-008'),
  extraTitle = '',
} = {}) {
  return `<main>
    <h3>Cards Generally Permitted in Standard Regulation</h3><p>…</p>
    ${permitted}
    <h3>Cards Eligible for Use Under Block Number ④</h3><p>…</p>
    ${blockFour}
    ${extraTitle}
    <h3>Updated Block Number and cards that have been reprinted</h3>
    ${frame('EB04-061')}
  </main>`;
}

describe('parseRestrictionPage', () => {
  it('lit les bannies et les paires de la seule section en vigueur', () => {
    expect(parseRestrictionPage(restrictionPage())).toEqual({
      banned: ['OP06-047', 'ST10-001'],
      pairs: [
        ['OP11-040', 'OP11-067'],
        ['OP11-040', 'OP08-069'],
      ],
    });
  });

  it("accepte une catégorie annoncée vide, mais pas une catégorie qu'on ne sait plus lire", () => {
    const empty = '<p>There are currently no cards in this category.</p>';
    expect(
      parseRestrictionPage(restrictionPage({ pairs: empty })).pairs,
    ).toEqual([]);
    expect(() =>
      parseRestrictionPage(restrictionPage({ banned: '<table></table>' })),
    ).toThrow();
  });

  it.each([
    ['la section a disparu', '<main><h3>Autre</h3></main>'],
    [
      'un bloc de paire a trois cartes',
      restrictionPage({ pairs: frame('OP01-001', 'OP01-002', 'OP01-003') }),
    ],
    [
      'un bloc de paire a une seconde liste',
      restrictionPage({
        pairs: `<div class="bgFrame"><ul>${link('OP01-001')}${link('OP01-002')}</ul><ul>${link('OP01-003')}</ul></div>`,
      }),
    ],
    [
      'une carte est écrite sans lien à côté de la liste',
      restrictionPage({
        banned: `${frame('OP06-047')}<p>OP06-086 Gecko Moria</p>`,
      }),
    ],
    [
      'une catégorie inconnue apparaît',
      restrictionPage({ banned: `${frame('OP06-047')}<h4>Autre</h4>` }),
    ],
    [
      "une ligne n'a plus de lien reconnu",
      restrictionPage({ banned: '<ul><li>・OP06-047 Pudding</li></ul>' }),
    ],
  ])('refuse la page quand %s', (_, html) => {
    expect(() => parseRestrictionPage(html)).toThrow();
  });
});

describe('parseBlockPage', () => {
  it('lit les cartes toujours permises et celles du bloc 4', () => {
    expect(parseBlockPage(blockPage())).toEqual({
      permitted: ['EB01-006', 'OP18-031'],
      blockFour: ['OP01-039', 'ST06-008'],
    });
  });

  it.each([
    ['une liste est vide', blockPage({ permitted: '' })],
    [
      "une autre liste d'éligibilité apparaît",
      blockPage({
        extraTitle: '<h3>Cards Eligible for Use Under Block Number ⑤</h3>',
      }),
    ],
    ['les titres ont changé', '<main></main>'],
  ])('refuse la page quand %s', (_, html) => {
    expect(() => parseBlockPage(html)).toThrow();
  });
});
