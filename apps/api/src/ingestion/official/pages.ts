// Lecture des pages de règles officielles. Elles ne sont pas des API : tout ce qui sort de la
// structure connue lève une erreur, pour garder les anciennes données plutôt qu'en lire de fausses.

export interface Restrictions {
  banned: string[];
  pairs: [string, string][];
}

export interface BlockExceptions {
  permitted: string[]; // légales en Standard quel que soit leur bloc
  blockFour: string[]; // traitées comme étant du bloc 4
}

// « Restricted Cards » est connue mais pas lue : elle ne bannit rien.
const CATEGORIES = ['Banned Cards', 'Restricted Cards', 'Banned Pair Cards'];
const NO_CARDS = /There are currently no cards in this category/;
const CARD_LINK = /freewords=([A-Z]{1,4}\d{0,2}-\d{3})(?![\w-])/g;

const codesIn = (html: string) => [
  ...new Set([...html.matchAll(CARD_LINK)].map((m) => m[1])),
];

// Répété tant qu'il reste une balise : en retirer une peut en reformer une autre.
function withoutTags(html: string, replacement: string): string {
  let result = html;
  let previous: string;
  do {
    previous = result;
    result = result.replace(/<[^<>]*>/g, replacement);
  } while (result !== previous);
  return result;
}

const text = (html: string) =>
  withoutTags(html, '').replace(/\s+/g, ' ').trim();

// Les titres d'un niveau, chacun avec ce qui le suit jusqu'au titre suivant.
function sections(html: string, tag: 'h3' | 'h4') {
  const parts = html.split(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  const found: { title: string; body: string }[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    found.push({ title: text(parts[i]), body: parts[i + 1] });
  }
  return found;
}

function bodyOf(found: ReturnType<typeof sections>, title: string): string {
  const section = found.find((s) => s.title === title);
  if (!section) throw new Error(`Section « ${title} » introuvable`);
  return section.body;
}

// Les codes d'une liste : chaque ligne et chaque carte citée doivent avoir leur lien, et il en faut au moins un.
function listedCodes(body: string, title: string): string[] {
  // Seules les lignes de la première liste : le reste de la page peut en contenir d'autres.
  const lines = body.split('</ul>')[0].match(/<li[\s>][\s\S]*?<\/li>/g) ?? [];
  const codes = codesIn(body);
  // Les balises deviennent des espaces, pour ne pas coller un code au mot qui précède.
  const cited =
    withoutTags(body, ' ').match(/\b[A-Z]{1,4}\d{0,2}-\d{3}\b/g) ?? [];
  if (
    !codes.length ||
    lines.some((line) => !codesIn(line).length) ||
    cited.some((code) => !codes.includes(code))
  ) {
    throw new Error(`Liste « ${title} » non reconnue`);
  }
  return codes;
}

export function parseRestrictionPage(html: string): Restrictions {
  const active = bodyOf(sections(html, 'h3'), 'Cards with Active Restrictions');
  const categories = sections(active, 'h4');
  const unknown = categories.find((c) => !CATEGORIES.includes(c.title));
  if (unknown) throw new Error(`Catégorie inconnue : « ${unknown.title} »`);

  const banned = bodyOf(categories, 'Banned Cards');
  const pairs = bodyOf(categories, 'Banned Pair Cards');

  // Une paire par cadre.
  const [intro, ...frames] = pairs.split('class="bgFrame"');
  if (!frames.length && !NO_CARDS.test(intro)) {
    throw new Error('Paires interdites non reconnues');
  }
  if (codesIn(intro).length) {
    throw new Error('Carte hors cadre dans les paires interdites');
  }

  return {
    banned: NO_CARDS.test(banned) ? [] : listedCodes(banned, 'Banned Cards'),
    pairs: frames.map((frame) => {
      // Le dernier cadre est suivi du reste de la page, qui ne cite aucune carte.
      const codes = listedCodes(frame, 'Banned Pair Cards');
      const lists = frame.split('</ul>')[0];
      if (codes.length !== 2 || codesIn(lists).length !== 2) {
        throw new Error(`Paire de ${codes.length} carte(s) : ${codes.join()}`);
      }
      return [codes[0], codes[1]];
    }),
  };
}

const PERMITTED = 'Cards Generally Permitted in Standard Regulation';
const BLOCK_FOUR = 'Cards Eligible for Use Under Block Number ④';

export function parseBlockPage(html: string): BlockExceptions {
  const found = sections(html, 'h3');
  const unknown = found.find(
    (s) =>
      s.title.includes('Eligible for Use Under Block Number') &&
      s.title !== BLOCK_FOUR,
  );
  if (unknown) throw new Error(`Liste inconnue : « ${unknown.title} »`);

  return {
    permitted: listedCodes(bodyOf(found, PERMITTED), PERMITTED),
    blockFour: listedCodes(bodyOf(found, BLOCK_FOUR), BLOCK_FOUR),
  };
}
