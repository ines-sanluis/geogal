export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

export type LetterState = "correct" | "present" | "absent";

// Galician alphabet (plus the letters that only appear in loanwords are
// left out on purpose: j, k, w, y)
export const ALPHABET = "ABCDEFGHILMNÑOPQRSTUVXZ";

// Upper-case and drop accents, but keep Ñ
export function normalizeWord(word: string): string {
  return word
    .toUpperCase()
    .replace(/Ñ/g, "\u0000")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\u0000/g, "Ñ");
}

// Standard two-pass evaluation so repeated letters are coloured correctly
export function evaluateGuess(guess: string, answer: string): LetterState[] {
  const g = Array.from(normalizeWord(guess));
  const a = Array.from(normalizeWord(answer));
  const result: LetterState[] = g.map(() => "absent");
  const remaining: Record<string, number> = {};

  g.forEach((letter, i) => {
    if (letter === a[i]) {
      result[i] = "correct";
    } else {
      remaining[a[i]] = (remaining[a[i]] || 0) + 1;
    }
  });
  g.forEach((letter, i) => {
    if (result[i] !== "correct" && remaining[letter] > 0) {
      result[i] = "present";
      remaining[letter] -= 1;
    }
  });
  return result;
}

const RANK: Record<LetterState, number> = { absent: 0, present: 1, correct: 2 };

// Best known state for each letter, to colour the on-screen keyboard
export function keyboardStates(
  guesses: string[],
  answer: string
): Record<string, LetterState> {
  const states: Record<string, LetterState> = {};
  for (const guess of guesses) {
    const evaluation = evaluateGuess(guess, answer);
    Array.from(normalizeWord(guess)).forEach((letter, i) => {
      const current = states[letter];
      if (!current || RANK[evaluation[i]] > RANK[current]) {
        states[letter] = evaluation[i];
      }
    });
  }
  return states;
}
