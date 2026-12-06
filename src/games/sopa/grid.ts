import { normalizeWord } from "../palabra/logic";

export const SIZE = 10;
const DIRECTIONS = [
  [0, 1], [1, 0], [1, 1], [-1, 1],
  [0, -1], [-1, 0], [-1, -1], [1, -1],
];
// Filler letters, weighted towards common Galician letters
const FILLER = "AAAAEEEEOOOIIRRSSNNLLCCTTDUMPXGBVÑZFHQ";

export interface Placement {
  word: string; // normalized
  cells: [number, number][];
}

// Places every word in a SIZE x SIZE grid (in any of 8 directions, letters
// may cross when they match) and fills the rest with random letters.
export function buildGrid(words: string[], random: () => number) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const grid: string[][] = Array.from({ length: SIZE }, () =>
      Array(SIZE).fill("")
    );
    const placements: Placement[] = [];
    // Longest words first, they are the hardest to fit
    const sorted = [...words]
      .map(normalizeWord)
      .sort((a, b) => b.length - a.length);
    let ok = true;
    for (const word of sorted) {
      const letters = Array.from(word);
      let placed = false;
      for (let t = 0; t < 300 && !placed; t++) {
        const [dr, dc] = DIRECTIONS[Math.floor(random() * DIRECTIONS.length)];
        const r0 = Math.floor(random() * SIZE);
        const c0 = Math.floor(random() * SIZE);
        const cells: [number, number][] = letters.map((_, i) => [
          r0 + dr * i,
          c0 + dc * i,
        ]);
        const fits = cells.every(
          ([r, c], i) =>
            r >= 0 &&
            r < SIZE &&
            c >= 0 &&
            c < SIZE &&
            (grid[r][c] === "" || grid[r][c] === letters[i])
        );
        if (fits) {
          cells.forEach(([r, c], i) => (grid[r][c] = letters[i]));
          placements.push({ word, cells });
          placed = true;
        }
      }
      if (!placed) {
        ok = false;
        break;
      }
    }
    if (ok) {
      for (const row of grid) {
        for (let c = 0; c < SIZE; c++) {
          if (!row[c]) row[c] = FILLER[Math.floor(random() * FILLER.length)];
        }
      }
      return { grid, placements };
    }
  }
  throw new Error("Could not build the grid");
}

// Cells on the straight line between two cells, or null if not in line
export function lineBetween(
  [r1, c1]: [number, number],
  [r2, c2]: [number, number]
): [number, number][] | null {
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  if (r1 + dr * len !== r2 || c1 + dc * len !== c2) return null;
  return Array.from({ length: len + 1 }, (_, i) => [r1 + dr * i, c1 + dc * i]);
}
