import { useEffect, useState } from "react";
import { LIST_WORDS } from "./words";
import { normalizeWord } from "./logic";

// Returns a checker for five-letter Galician words. The Hunspell list is
// loaded on demand; until then only the project's list can be checked and
// other words are accepted rather than wrongly rejected.
function useDictionary() {
  const [hunspell, setHunspell] = useState<Set<string> | null>(null);
  useEffect(() => {
    import("./hunspell-words").then(({ default: words }) =>
      setHunspell(new Set(words.map(normalizeWord)))
    );
  }, []);
  return (word: string) => {
    const normalized = normalizeWord(word);
    return LIST_WORDS.has(normalized) || !hunspell || hunspell.has(normalized);
  };
}

export default useDictionary;
