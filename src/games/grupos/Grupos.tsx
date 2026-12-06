import React, { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { toast } from "react-toastify";
import PUZZLES, { Group } from "./data";
import {
  dailyRandom,
  getDailyIndex,
  getDayNumber,
  loadDaily,
  saveDaily,
  shuffle,
} from "../../utils/date";
import useTimeUntilMidnight from "../../hooks/useTimeUntilMidnight";
import ShareResult from "../../components/ShareResult";
import Button from "../../components/Button";
import Stats from "../../components/Stats";
import useKeyboardShortcuts from "../../hooks/useKeyboardShortcuts";

const STORAGE_KEY = "xeo-gal-grupos";
const MAX_MISTAKES = 4;
// From easiest to hardest group
const COLORS = [
  "bg-amber-300 text-amber-950",
  "bg-teal-400 text-teal-950",
  "bg-sky-400 text-sky-950",
  "bg-fuchsia-400 text-fuchsia-950",
];
const EMOJI = ["🟨", "🟩", "🟦", "🟪"];

interface GruposState {
  // Every submitted selection of four words
  attempts: string[][];
}

function Grupos() {
  const puzzle = useMemo(
    () => PUZZLES[getDailyIndex(PUZZLES.length, "grupos")],
    []
  );
  const groupOf = useMemo(() => {
    const map: Record<string, number> = {};
    puzzle.forEach((g, i) => g.words.forEach((w) => (map[w] = i)));
    return map;
  }, [puzzle]);

  const [order, setOrder] = useState(() =>
    shuffle(
      puzzle.flatMap((g) => g.words),
      dailyRandom("grupos")
    )
  );
  const [attempts, setAttempts] = useState<string[][]>(
    () => loadDaily<GruposState>(STORAGE_KEY)?.attempts || []
  );
  const [selected, setSelected] = useState<string[]>([]);
  const timeLeft = useTimeUntilMidnight();

  const groupsOf = (words: string[]) => words.map((w) => groupOf[w]);
  const isSolved = (words: string[]) =>
    groupsOf(words).every((g) => g === groupOf[words[0]]);
  const solved = attempts.filter(isSolved).map((a) => groupOf[a[0]]);
  const mistakes = attempts.length - solved.length;
  const hasWon = solved.length === puzzle.length;
  const isGameOver = hasWon || mistakes >= MAX_MISTAKES;
  // When the game is lost, reveal the rest of the groups
  const shownGroups = isGameOver
    ? [...solved, ...puzzle.map((_, i) => i).filter((i) => !solved.includes(i))]
    : solved;
  const remaining = order.filter((w) => !shownGroups.includes(groupOf[w]));

  useEffect(() => {
    saveDaily<GruposState>(STORAGE_KEY, { attempts });
  }, [attempts]);

  const toggle = (word: string) => {
    if (isGameOver) return;
    setSelected((s) =>
      s.includes(word)
        ? s.filter((w) => w !== word)
        : s.length < 4
        ? [...s, word]
        : s
    );
  };

  const submit = () => {
    if (selected.length !== 4) return;
    const key = [...selected].sort().join("|");
    if (attempts.some((a) => [...a].sort().join("|") === key)) {
      // Same selection twice does not cost a mistake
      toast.warning("Xa probaches eses catro");
      return;
    }
    const groups = groupsOf(selected);
    setAttempts([...attempts, selected]);
    if (isSolved(selected)) {
      setSelected([]);
      if (solved.length + 1 === puzzle.length) {
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
      }
    } else {
      const counts = groups.reduce<Record<number, number>>(
        (acc, g) => ({ ...acc, [g]: (acc[g] || 0) + 1 }),
        {}
      );
      if (Object.values(counts).includes(3)) {
        toast.info("Case! Só che falta unha.");
      }
    }
  };

  // Enter submits, Escape clears the selection
  useKeyboardShortcuts((key) => {
    if (isGameOver) return false;
    if (key === "Enter" && selected.length === 4) {
      submit();
      return true;
    }
    if (key === "Escape") {
      setSelected([]);
      return true;
    }
    return false;
  });

  const shareText = () =>
    `🧩 Catro grupos #${getDayNumber()}\n${attempts
      .map((a) =>
        groupsOf(a)
          .map((g) => EMOJI[g])
          .join("")
      )
      .join("\n")}`;

  return (
    <div className="flex flex-col gap-3 w-full md:max-w-[45vh] p-2">
      <div>
        <h2 className="text-2xl font-bold">Catro grupos</h2>
        <p className="text-sm">
          Atopa os catro grupos de catro palabras que teñen algo en común.
          Coidado coas trampas!
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {shownGroups.map((g) => (
          <SolvedGroup key={g} group={puzzle[g]} color={COLORS[g]} />
        ))}
        <div className="grid grid-cols-4 gap-2">
          {remaining.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => toggle(word)}
              className={`h-16 rounded-lg px-1 text-sm font-bold break-words leading-tight transition-colors ${
                selected.includes(word)
                  ? "bg-slate-600 text-white"
                  : "bg-blue-100 text-blue-950 hover:bg-blue-200"
              }`}
            >
              {word}
            </button>
          ))}
        </div>
      </div>

      {!isGameOver ? (
        <>
          <p className="text-center text-sm">
            Erros restantes:{" "}
            {"●".repeat(MAX_MISTAKES - mistakes)}
            <span className="opacity-30">{"●".repeat(mistakes)}</span>
          </p>
          <div className="flex gap-2">
            <Button
              text="Mesturar"
              disabled={false}
              onClick={() =>
                setOrder((o) => shuffle(o, Math.random))
              }
            />
            <Button
              text="Desmarcar"
              disabled={selected.length === 0}
              onClick={() => setSelected([])}
            />
            <Button
              text="Enviar"
              disabled={selected.length !== 4}
              onClick={submit}
            />
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-2 text-center">
          <p className="text-lg font-semibold">
            {hasWon
              ? mistakes === 0
                ? "Perfecto! Sen ningún erro."
                : `Parabéns! Con ${mistakes} erro${mistakes === 1 ? "" : "s"}.`
              : "Esta vez non puido ser."}
          </p>
          <Stats game={STORAGE_KEY} won={hasWon} />
          <ShareResult text={shareText} />
          <p>Novos grupos en {timeLeft}.</p>
        </div>
      )}
    </div>
  );
}

function SolvedGroup({ group, color }: { group: Group; color: string }) {
  return (
    <div className={`rounded-lg p-3 text-center ${color}`}>
      <p className="font-bold uppercase text-sm">{group.title}</p>
      <p className="text-sm">{group.words.join(", ")}</p>
    </div>
  );
}

export default Grupos;
