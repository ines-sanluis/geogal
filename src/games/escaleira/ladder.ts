import { ANSWERS } from "../palabra/words";
import { normalizeWord } from "../palabra/logic";

// Graph of the answer words, linking words that differ in one letter.
// Words are compared normalized (upper case, no accents).
const WORDS = Array.from(new Set(ANSWERS.map(normalizeWord)));

const buckets = new Map<string, string[]>();
const patterns = (word: string) => {
  const letters = Array.from(word);
  return letters.map((_, i) =>
    [...letters.slice(0, i), "_", ...letters.slice(i + 1)].join("")
  );
};
for (const word of WORDS) {
  for (const p of patterns(word)) {
    const list = buckets.get(p) || [];
    list.push(word);
    buckets.set(p, list);
  }
}

export function differByOne(a: string, b: string) {
  const x = Array.from(a);
  const y = Array.from(b);
  return x.length === y.length && x.filter((l, i) => l !== y[i]).length === 1;
}

// Neighbours among the answer words; works for any word, also ones
// outside the list
export function neighbours(word: string): string[] {
  const result = new Set<string>();
  for (const p of patterns(word)) {
    for (const w of buckets.get(p) || []) if (w !== word) result.add(w);
  }
  return Array.from(result);
}

// Shortest path from `from` to `to` through answer words (both included)
export function shortestPath(from: string, to: string): string[] | null {
  const previous = new Map<string, string | null>([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const word = queue.shift()!;
    if (word === to) {
      const path = [word];
      let p = previous.get(word);
      while (p) {
        path.unshift(p);
        p = previous.get(p);
      }
      return path;
    }
    for (const n of neighbours(word)) {
      if (!previous.has(n)) {
        previous.set(n, word);
        queue.push(n);
      }
    }
  }
  return null;
}

// Today's puzzle: a start word and a target `steps` changes away
export function dailyLadder(random: () => number, steps = 4) {
  for (let tries = 0; tries < 500; tries++) {
    const start = WORDS[Math.floor(random() * WORDS.length)];
    // Breadth-first layers from the start word
    const depth = new Map<string, number>([[start, 0]]);
    let layer = [start];
    for (let d = 1; d <= steps && layer.length; d++) {
      const next: string[] = [];
      for (const w of layer) {
        for (const n of neighbours(w)) {
          if (!depth.has(n)) {
            depth.set(n, d);
            next.push(n);
          }
        }
      }
      layer = next;
    }
    const targets = Array.from(depth).filter(([, d]) => d === steps);
    if (targets.length) {
      const target = targets[Math.floor(random() * targets.length)][0];
      return { start, target, minimum: steps };
    }
  }
  return { start: "PRAIA", target: "PRAZA", minimum: 1 };
}
