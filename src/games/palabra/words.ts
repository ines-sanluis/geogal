import DICTIONARY from "./dictionary";
import { ALPHABET, WORD_LENGTH, normalizeWord } from "./logic";

// Words in the project's list that should never be the daily answer:
// abbreviations or noise, foreign words and vulgar or offensive words.
// They are still accepted as guesses.
const NOT_ANSWERS = new Set([
  // noise
  "octpc", "rdlex", "pasec", "fidda", "incra", "incre",
  // foreign words and units
  "scout", "stick", "smash", "stilb", "stock", "spray", "flirt", "crack",
  "trust", "twist", "round", "flash", "tutti", "suite", "henry", "hertz",
  "theta", "gamma", "sigma", "omega", "mahdi", "xihad", "sunna",
  // vulgar or offensive
  "merda", "fóder", "foder", "fodón", "vulva", "porno", "cagar", "cagán",
  "cagón", "peido", "coito", "zorra", "puñal", "droga", "orxía", "crica",
]);

const isPlayable = (word: string) => {
  const normalized = normalizeWord(word);
  return (
    Array.from(normalized).length === WORD_LENGTH &&
    Array.from(normalized).every((l) => ALPHABET.includes(l))
  );
};

// Daily answers: the project's list without excluded words, without letters
// foreign to Galician (j, k, w, y) and without entries that are written
// with a stress mark that is not used in normal spelling (verb lemmas such
// as "vótar" or "rétar": an accented vowel followed by a final -ar/-er/-ir).
const seen = new Set<string>();
export const ANSWERS = DICTIONARY.filter((word) => {
  const normalized = normalizeWord(word);
  if (seen.has(normalized)) return false;
  const keep =
    isPlayable(word) &&
    !NOT_ANSWERS.has(word) &&
    !/[áéíóú].*[aei]r$/.test(word);
  if (keep) seen.add(normalized);
  return keep;
});

// Every normalized word from the project's list, always valid as a guess
export const LIST_WORDS = new Set(
  DICTIONARY.filter(isPlayable).map(normalizeWord)
);
