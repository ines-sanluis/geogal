import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import confetti from "canvas-confetti";
import { ANSWERS, LIST_WORDS } from "./words";
import {
  ALPHABET,
  LetterState,
  MAX_ATTEMPTS,
  WORD_LENGTH,
  evaluateGuess,
  keyboardStates,
  normalizeWord,
} from "./logic";
import {
  getDailyIndex,
  getDayNumber,
  loadDaily,
  saveDaily,
} from "../../utils/date";
import useTimeUntilMidnight from "../../hooks/useTimeUntilMidnight";
import ShareResult from "../../components/ShareResult";
import Stats from "../../components/Stats";

const STORAGE_KEY = "xeo-gal-palabra";
const EMOJI: Record<LetterState, string> = {
  correct: "🟩",
  present: "🟨",
  absent: "⬛",
};
const KEY_ROWS = [
  ["Q", "E", "R", "T", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "L", "Ñ"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BORRAR"],
];

const cellColor: Record<LetterState, string> = {
  correct: "bg-teal-500 border-teal-500 text-white",
  present: "bg-amber-400 border-amber-400 text-white",
  absent: "bg-slate-500 border-slate-500 text-white",
};

interface PalabraState {
  guesses: string[];
}

function Palabra() {
  const [answer] = useState(
    () => ANSWERS[getDailyIndex(ANSWERS.length, "palabra")]
  );
  // Word forms from the Galician Hunspell dictionary, loaded on demand
  const [hunspell, setHunspell] = useState<Set<string> | null>(null);
  useEffect(() => {
    import("./hunspell-words").then(({ default: words }) =>
      setHunspell(new Set(words.map(normalizeWord)))
    );
  }, []);
  const [guesses, setGuesses] = useState<string[]>(
    () => loadDaily<PalabraState>(STORAGE_KEY)?.guesses || []
  );
  const [current, setCurrent] = useState("");
  const timeLeft = useTimeUntilMidnight();

  const target = normalizeWord(answer);
  const hasWon = guesses.includes(target);
  const isGameOver = hasWon || guesses.length >= MAX_ATTEMPTS;
  const keyStates = keyboardStates(guesses, answer);

  useEffect(() => {
    saveDaily<PalabraState>(STORAGE_KEY, { guesses });
  }, [guesses]);

  const submit = useCallback(() => {
    if (isGameOver) return;
    if (Array.from(current).length !== WORD_LENGTH) {
      toast.warning(`A palabra ten que ter ${WORD_LENGTH} letras`);
      return;
    }
    const isKnown =
      LIST_WORDS.has(current) ||
      current === target ||
      // Until the dictionary loads, don't reject words we can't check yet
      !hunspell ||
      hunspell.has(current);
    if (!isKnown) {
      toast.error("Esa palabra non está no dicionario");
      return;
    }
    if (guesses.includes(current)) {
      toast.warning("Xa probaches esa palabra");
      return;
    }
    const next = [...guesses, current];
    setGuesses(next);
    setCurrent("");
    if (current === target) {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
    }
  }, [current, guesses, isGameOver, target, hunspell]);

  const pressKey = useCallback(
    (key: string) => {
      if (isGameOver) return;
      if (key === "ENTER") {
        submit();
      } else if (key === "BORRAR") {
        setCurrent((c) => Array.from(c).slice(0, -1).join(""));
      } else {
        const letter = normalizeWord(key);
        if (ALPHABET.includes(letter) && letter.length === 1) {
          setCurrent((c) =>
            Array.from(c).length < WORD_LENGTH ? c + letter : c
          );
        }
      }
    },
    [isGameOver, submit]
  );

  // Physical keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Enter") pressKey("ENTER");
      else if (e.key === "Backspace") pressKey("BORRAR");
      else if (e.key.length === 1) pressKey(e.key);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pressKey]);

  const rows = Array.from({ length: MAX_ATTEMPTS }, (_, i) => {
    if (i < guesses.length) {
      const evaluation = evaluateGuess(guesses[i], answer);
      return Array.from(guesses[i]).map((l, j) => ({
        letter: l,
        state: evaluation[j] as LetterState | undefined,
      }));
    }
    const letters = i === guesses.length ? Array.from(current) : [];
    return Array.from({ length: WORD_LENGTH }, (_, j) => ({
      letter: letters[j] || "",
      state: undefined as LetterState | undefined,
    }));
  });

  const shareText = () => {
    const grid = guesses
      .map((g) =>
        evaluateGuess(g, answer)
          .map((s) => EMOJI[s])
          .join("")
      )
      .join("\n");
    return `🔤 Palabra do día #${getDayNumber()} ${
      hasWon ? guesses.length : "X"
    }/${MAX_ATTEMPTS}\n${grid}`;
  };

  return (
    <div className="flex flex-col gap-4 w-full md:max-w-[45vh] p-2 items-center">
      <div className="w-full">
        <h2 className="text-2xl font-bold">Palabra do día</h2>
        <p className="text-sm">
          Adiviña a palabra galega de {WORD_LENGTH} letras en {MAX_ATTEMPTS}{" "}
          intentos. 🟩 letra no seu sitio, 🟨 letra noutro sitio, ⬛ non está.
        </p>
      </div>

      <div className="grid gap-1.5" role="grid" aria-label="Taboleiro">
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-5 gap-1.5" role="row">
            {row.map((cell, j) => (
              <div
                key={j}
                role="gridcell"
                className={`w-14 h-14 flex items-center justify-center text-2xl font-bold uppercase border-2 rounded-md transition-colors duration-300 ${
                  cell.state
                    ? cellColor[cell.state]
                    : cell.letter
                    ? "border-blue-400 bg-blue-50 text-blue-950"
                    : "border-blue-200 bg-blue-50"
                }`}
              >
                {cell.letter}
              </div>
            ))}
          </div>
        ))}
      </div>

      {isGameOver ? (
        <div className="w-full flex flex-col gap-2 text-center">
          <p className="text-lg font-semibold">
            {hasWon
              ? `Parabéns! Acertaches en ${guesses.length} intento${
                  guesses.length === 1 ? "" : "s"
                }.`
              : "Esta vez non puido ser."}
          </p>
          <p>
            A palabra era{" "}
            <span className="font-bold uppercase">{answer}</span>.
          </p>
          <Stats game={STORAGE_KEY} won={hasWon} />
          <ShareResult text={shareText} />
          <p>Próxima palabra en {timeLeft}.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5 w-full select-none">
          {KEY_ROWS.map((row, i) => (
            <div key={i} className="flex gap-1 justify-center">
              {row.map((key) => {
                const state = keyStates[key];
                const wide = key.length > 1;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => pressKey(key)}
                    className={`h-12 rounded-md font-semibold text-sm ${
                      wide ? "px-2 flex-[1.5]" : "flex-1"
                    } ${
                      state
                        ? cellColor[state]
                        : "bg-blue-100 text-blue-950 hover:bg-blue-200"
                    }`}
                  >
                    {key === "BORRAR" ? "⌫" : key === "ENTER" ? "Enviar" : key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Palabra;
