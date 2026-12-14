// Les cartes gardent une taille lisible : quand la place manque, la grille perd des colonnes.
// La largeur minimale suit l'écran, et il reste toujours au moins deux cartes par ligne.
export const CARD_GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(clamp(9.5rem,11vw,16rem),calc(50%-0.75rem)),1fr))] gap-3 md:gap-6"
