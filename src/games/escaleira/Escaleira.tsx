import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import confetti from "canvas-confetti";
import {
  dailyRandom,
  getDayNumber,
  loadDaily,
  saveDaily,
} from "../../utils/date";
import { ALPHABET, WORD_LENGTH, normalizeWord } from "../palabra/logic";
import useDictionary from "../palabra/useDictionary";
import { dailyLadder, differByOne, shortestPath } from "./ladder";
import useTimeUntilMidnight from "../../hooks/useTimeUntilMidnight";
import ShareResult from "../../components/ShareResult";
import Stats from "../../components/Stats";
import Button from "../../components/Button";

const STORAGE_KEY = "xeo-gal-escaleira";

interface EscaleiraState {
  steps: string[];
  hints: number;
}

function Rung({
  word,
  previous,
  variant,
}: {
  word: string;
  previous?: string;
  variant: "start" | "step" | "target";
}) {
  const letters = Array.from(word);
  const prev = previous ? Array.from(previous) : [];
  const base =
    variant === "start"
      ? "bg-teal-500 text-white"
      : variant === "target"
      ? "bg-blue-600 text-white"
      : "bg-blue-50 text-blue-950";
  return (
    <div className="flex gap-1 justify-center">
      {letters.map((l, i) => (
        <span
          key={i}
          className={`w-11 h-11 flex items-center justify-center rounded-md text-xl font-bold ${base} ${
            previous && prev[i] !== l ? "ring-2 ring-amber-400" : ""
          }`}
        >
          {l}
        </span>
      ))}
    </div>
  );
}

function Escaleira() {
  const { start, target, minimum } = useMemo(
    () => dailyLadder(dailyRandom("escaleira")),
    []
  );
  const saved = loadDaily<EscaleiraState>(STORAGE_KEY);
  const [steps, setSteps] = useState<string[]>(saved?.steps || []);
  const [hints, setHints] = useState(saved?.hints || 0);
  const [input, setInput] = useState("");
  const isWord = useDictionary();
  const timeLeft = useTimeUntilMidnight();

  const current = steps.length ? steps[steps.length - 1] : start;
  const hasWon = current === target;

  useEffect(() => {
    saveDaily<EscaleiraState>(STORAGE_KEY, { steps, hints });
  }, [steps, hints]);

  const addWord = (raw: string) => {
    if (hasWon) return;
    const word = normalizeWord(raw.trim());
    if (
      Array.from(word).length !== WORD_LENGTH ||
      !Array.from(word).every((l) => ALPHABET.includes(l))
    ) {
      toast.warning(`Escribe unha palabra de ${WORD_LENGTH} letras`);
      return;
    }
    if (!differByOne(current, word)) {
      toast.warning(`Cambia só unha letra de ${current}`);
      return;
    }
    if (word === start || steps.includes(word)) {
      toast.warning("Esa palabra xa está na escaleira");
      return;
    }
    if (word !== target && !isWord(word)) {
      toast.error("Esa palabra non está no dicionario");
      return;
    }
    setSteps([...steps, word]);
    setInput("");
    if (word === target) {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
    }
  };

  const undo = () => setSteps(steps.slice(0, -1));

  const hint = () => {
    const path = shortestPath(current, target);
    if (!path || path.length < 2) {
      toast.info("Desde aquí non atopo camiño: desfai algún chanzo.");
      return;
    }
    setHints(hints + 1);
    addWord(path[1]);
  };

  const result =
    steps.length === minimum && hints === 0
      ? "Perfecto! Fixéchelo no mínimo de chanzos."
      : `Chegaches en ${steps.length} chanzos (mínimo: ${minimum})${
          hints ? `, con ${hints} pista${hints === 1 ? "" : "s"}` : ""
        }.`;

  const shareText = () =>
    `🪜 Escaleira #${getDayNumber()}\n${start} → ${target}\n${
      "🟩".repeat(Math.min(steps.length, minimum)) +
      "🟨".repeat(Math.max(0, steps.length - minimum))
    }${hints ? ` 💡${hints}` : ""}`;

  return (
    <div className="flex flex-col gap-3 w-full md:max-w-[45vh] p-2">
      <div>
        <h2 className="text-2xl font-bold">Escaleira</h2>
        <p className="text-sm">
          Vai de <strong>{start}</strong> a <strong>{target}</strong> cambiando
          unha soa letra en cada chanzo. Todas as palabras teñen que existir.
          Pódese en {minimum} chanzos.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Rung word={start} variant="start" />
        {steps.map((w, i) => (
          <Rung
            key={w}
            word={w}
            previous={i === 0 ? start : steps[i - 1]}
            variant={w === target ? "target" : "step"}
          />
        ))}
        {!hasWon && (
          <>
            <div className="text-center text-xl opacity-50" aria-hidden>
              ⋮
            </div>
            <Rung word={target} variant="target" />
          </>
        )}
      </div>

      {!hasWon ? (
        <>
          <form
            className="flex w-full border border-blue-200 rounded-lg shadow-md"
            onSubmit={(e) => {
              e.preventDefault();
              addWord(input);
            }}
          >
            <input
              className="rounded-l-lg h-12 px-3 w-full bg-blue-50 text-blue-950 uppercase"
              value={input}
              maxLength={WORD_LENGTH}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Cambia unha letra de ${current}`}
              autoCapitalize="characters"
              autoComplete="off"
              aria-label="Seguinte palabra"
            />
            <button
              type="submit"
              className="h-12 px-4 rounded-r-lg font-semibold text-blue-50 bg-blue-500 hover:bg-blue-600"
            >
              Engadir
            </button>
          </form>
          <div className="flex gap-2">
            <Button
              text="↩ Desfacer"
              disabled={steps.length === 0}
              onClick={undo}
            />
            <Button text="💡 Pista" disabled={false} onClick={hint} />
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-2 text-center">
          <p className="text-lg font-semibold">{result}</p>
          <Stats game={STORAGE_KEY} won={hasWon} />
          <ShareResult text={shareText} />
          <p>Nova escaleira en {timeLeft}.</p>
        </div>
      )}
    </div>
  );
}

export default Escaleira;
