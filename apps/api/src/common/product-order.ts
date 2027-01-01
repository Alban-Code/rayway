// L'ordre de la liste des produits : les boosters, puis les decks, puis les produits sans numéro.
const FAMILIES = ['OP', 'EB', 'PRB', 'ST', 'PROMO', 'OTHER'];

const rank = (code: string) => {
  const index = FAMILIES.indexOf(/^[A-Z]*/.exec(code)![0]);
  return index === -1 ? FAMILIES.length : index;
};

export const compareProductCodes = (a: string, b: string): number =>
  rank(a) - rank(b) || a.localeCompare(b, 'en', { numeric: true });
