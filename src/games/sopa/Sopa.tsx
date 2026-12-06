import React, { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import {
  dailyRandom,
  getDailyIndex,
  getDayNumber,
  loadDaily,
  saveDaily,
} from "../../utils/date";
import { normalizeWord } from "../palabra/logic";
import THEMES from "./themes";
import { SIZE, buildGrid, lineBetween } from "./grid";
import useKeyboardShortcuts from "../../hooks/useKeyboardShortcuts";
import useTimeUntilMidnight from "../../hooks/useTimeUntilMidnight";
import ShareResult from "../../components/ShareResult";
import Stats from "../../components/Stats";

const STORAGE_KEY = "xeo-gal-sopa";
const FOUND_COLORS = [
  "bg-amber-300", "bg-teal-300", "bg-sky-300", "bg-fuchsia-300",
  "bg-lime-300", "bg-orange-300", "bg-violet-300", "bg-rose-300",
];

interface SopaState {
  found: string[];
  seconds: number;
}

type Cell = [number, number];
const key = ([r, c]: Cell) => `${r},${c}`;

function Sopa() {
  const theme = useMemo(
    () => THEMES[getDailyIndex(THEMES.length, "sopa")],
    []
  );
  const { grid, placements } = useMemo(
    () => buildGrid(theme.words, dailyRandom("sopa")),
    [theme]
  );
  const saved = loadDaily<SopaState>(STORAGE_KEY);
  const [found, setFound] = useState<string[]>(saved?.found || []);
  const [seconds, setSeconds] = useState(saved?.seconds || 0);
  const [anchor, setAnchor] = useState<Cell | null>(null);
  const [hover, setHover] = useState<Cell | null>(null);
  const nextChallenge = useTimeUntilMidnight();

  const hasWon = found.length === placements.length;

  useEffect(() => {
    saveDaily<SopaState>(STORAGE_KEY, { found, seconds });
  }, [found, seconds]);

  // Time only runs while the page is open and the puzzle is not solved
  useEffect(() => {
    if (hasWon) return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [hasWon]);

  // Colour of each cell that belongs to a found word
  const foundCells = new Map<string, string>();
  placements.forEach((p) => {
    const i = found.indexOf(p.word);
    if (i >= 0) {
      p.cells.forEach((c) =>
        foundCells.set(key(c), FOUND_COLORS[i % FOUND_COLORS.length])
      );
    }
  });
  const preview = new Set(
    anchor && hover ? (lineBetween(anchor, hover) || []).map(key) : []
  );

  const select = (cell: Cell) => {
    if (hasWon) return;
    if (!anchor) {
      setAnchor(cell);
      return;
    }
    const line = lineBetween(anchor, cell);
    setAnchor(null);
    if (!line) return;
    const text = line.map(([r, c]) => grid[r][c]).join("");
    const reversed = Array.from(text).reverse().join("");
    const match = placements.find(
      (p) =>
        !found.includes(p.word) &&
        (p.word === text || p.word === reversed) &&
        // the selected cells must be exactly the word's cells
        p.cells.map(key).sort().join() === line.map(key).sort().join()
    );
    if (match) {
      const next = [...found, match.word];
      setFound(next);
      if (next.length === placements.length) {
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
      }
    }
  };

  useKeyboardShortcuts((k) => {
    if (k === "Escape" && anchor) {
      setAnchor(null);
      return true;
    }
    return false;
  });

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const shareText = () =>
    `🔎 Sopa de letras #${getDayNumber()}\n«${theme.title}»: ${found.length}/${placements.length} en ${time}`;

  return (
    <div className="flex flex-col gap-3 w-full md:max-w-[50vh] p-2">
      <div>
        <h2 className="text-2xl font-bold">Sopa de letras</h2>
        <p className="text-sm">
          Tema do día: <strong>{theme.title}</strong>. Toca a primeira e a
          última letra de cada palabra. Poden ir en calquera dirección.
        </p>
      </div>

      <div className="flex justify-between text-sm font-semibold">
        <span>
          {found.length} / {placements.length} palabras
        </span>
        <span>⏱️ {time}</span>
      </div>

      <div
        className="grid gap-0.5 bg-blue-200 p-0.5 rounded-lg select-none touch-manipulation"
        style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}
        onMouseLeave={() => setHover(null)}
      >
        {grid.map((row, r) =>
          row.map((letter, c) => {
            const k = key([r, c]);
            const isAnchor = anchor && key(anchor) === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => select([r, c])}
                onMouseEnter={() => setHover([r, c])}
                className={`aspect-square flex items-center justify-center text-lg font-bold rounded-sm text-blue-950 ${
                  isAnchor
                    ? "bg-blue-600 text-white"
                    : preview.has(k)
                    ? "bg-blue-300"
                    : foundCells.get(k) || "bg-blue-50 hover:bg-blue-100"
                }`}
              >
                {letter}
              </button>
            );
          })
        )}
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
        {theme.words.map((w) => {
          const isFound = found.includes(normalizeWord(w));
          return (
            <li
              key={w}
              className={isFound ? "line-through opacity-60" : "font-semibold"}
            >
              {isFound ? "✅" : "▫️"} {w}
            </li>
          );
        })}
      </ul>

      {hasWon && (
        <div className="flex flex-col gap-2 text-center">
          <p className="text-lg font-semibold">
            Parabéns! Atopaches todas en {time}.
          </p>
          <Stats game={STORAGE_KEY} won />
          <ShareResult text={shareText} />
          <p>Nova sopa en {nextChallenge}.</p>
        </div>
      )}
    </div>
  );
}

export default Sopa;
