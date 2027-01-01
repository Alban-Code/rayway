// Plafonds des entrées. Ceux des champs saisis sont repris en maxLength dans les formulaires du front.
export const MAX_USER_NAME = 50;
export const MAX_EMAIL = 254;
export const MAX_DECK_NAME = 100;
export const MAX_DECK_DESCRIPTION = 1000;
// Au-dessus des 50 cartes permises : un deck un peu trop gros garde son message DECK_TOO_LARGE.
export const MAX_DECK_LINES = 100;
export const MAX_SEARCH = 100;
export const MAX_FILTER_VALUES = 100;
export const MAX_PAGE = 10_000;
// Coût, contre, bloc : au-delà d'un entier Postgres, la requête échouerait en 500.
export const MAX_CARD_NUMBER = 100_000;
