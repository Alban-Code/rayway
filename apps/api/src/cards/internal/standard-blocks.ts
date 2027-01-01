// Les blocs admis en Standard changent chaque 1er avril : 2 à 5 en 2026-2027, 3 à 6 en 2027-2028.
export function standardBlocks(now: Date): number[] {
  const season = now.getUTCFullYear() - (now.getUTCMonth() < 3 ? 1 : 0);
  const first = season - 2024;
  return [first, first + 1, first + 2, first + 3];
}
