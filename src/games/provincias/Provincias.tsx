import React, { useEffect, useMemo, useRef, useState } from "react";
import { municipalitiesData } from "../../data/municipalities-wgs84";
import {
  dailyRandom,
  getDayNumber,
  loadDaily,
  saveDaily,
  shuffle,
} from "../../utils/date";
import useKeyboardShortcuts from "../../hooks/useKeyboardShortcuts";
import useTimeUntilMidnight from "../../hooks/useTimeUntilMidnight";
import ShareResult from "../../components/ShareResult";
import Stats from "../../components/Stats";
import Button from "../../components/Button";

const STORAGE_KEY = "xeo-gal-provincias";
const DURATION = 60;
// A score from which the day counts as won in the statistics
const GOOD_SCORE = 15;
const PROVINCES = ["A Coruña", "Lugo", "Ourense", "Pontevedra"];
const COLORS = [
  "bg-sky-500 hover:bg-sky-600",
  "bg-teal-500 hover:bg-teal-600",
  "bg-amber-500 hover:bg-amber-600",
  "bg-fuchsia-500 hover:bg-fuchsia-600",
];

interface Answer {
  name: string;
  guess: string;
}
interface ProvinciasState {
  answers: Answer[];
  // Set when the minute starts; a reload after that ends the game
  started: boolean;
  finished: boolean;
}

const provinceOf = new Map(
  municipalitiesData.features.map((f) => [
    f.properties?.NAMEUNIT as string,
    f.properties?.PROVINCIA as string,
  ])
);

function Provincias() {
  const order = useMemo(
    () => shuffle(Array.from(provinceOf.keys()), dailyRandom("provincias")),
    []
  );
  const [state, setState] = useState<ProvinciasState>(() => {
    const saved = loadDaily<ProvinciasState>(STORAGE_KEY);
    // Leaving the page during the minute ends the game
    return saved
      ? { ...saved, finished: saved.finished || saved.started }
      : { answers: [], started: false, finished: false };
  });
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [flash, setFlash] = useState<"ok" | "ko" | null>(null);
  const flashTimer = useRef<number>();
  const nextChallenge = useTimeUntilMidnight();

  const { answers, started, finished } = state;
  const playing = started && !finished;
  const current = order[answers.length % order.length];
  const score = answers.filter((a) => provinceOf.get(a.name) === a.guess).length;
  const mistakes = answers.filter((a) => provinceOf.get(a.name) !== a.guess);

  useEffect(() => {
    saveDaily<ProvinciasState>(STORAGE_KEY, state);
  }, [state]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setState((s) => ({ ...s, finished: true }));
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const start = () => setState((s) => ({ ...s, started: true }));

  const answer = (province: string) => {
    if (!playing) return;
    const ok = provinceOf.get(current) === province;
    setFlash(ok ? "ok" : "ko");
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 250);
    setState((s) => ({
      ...s,
      answers: [...s.answers, { name: current, guess: province }],
    }));
  };

  useKeyboardShortcuts((key) => {
    if (!started && (key === "Enter" || key === " ")) {
      start();
      return true;
    }
    const n = Number(key);
    if (playing && n >= 1 && n <= 4) {
      answer(PROVINCES[n - 1]);
      return true;
    }
    return false;
  });

  const shareText = () =>
    `⏱️ Contrarreloxo de provincias #${getDayNumber()}\n✅ ${score} acertos en ${DURATION} segundos${
      mistakes.length ? `\n❌ ${mistakes.length} fallos` : ""
    }`;

  return (
    <div className="flex flex-col gap-4 w-full md:max-w-[45vh] p-2">
      <div>
        <h2 className="text-2xl font-bold">Contrarreloxo de provincias</h2>
        <p className="text-sm">
          Tes {DURATION} segundos para dicir de que provincia é cada concello.
          Só tes un intento ao día. No ordenador, usa as teclas 1 a 4.
        </p>
      </div>

      {!started && (
        <Button text="Comezar ⏎" disabled={false} onClick={start} />
      )}

      {playing && (
        <>
          <div className="flex justify-between font-semibold">
            <span>✅ {score}</span>
            <span className={timeLeft <= 10 ? "text-red-600" : ""}>
              ⏱️ {timeLeft} s
            </span>
          </div>
          <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-1000 ease-linear"
              style={{ width: `${(timeLeft / DURATION) * 100}%` }}
            />
          </div>
          <div
            className={`flex items-center justify-center h-28 rounded-xl text-3xl font-bold text-center px-2 transition-colors ${
              flash === "ok"
                ? "bg-green-200"
                : flash === "ko"
                ? "bg-red-200"
                : "bg-blue-50"
            } text-blue-950`}
            aria-live="polite"
          >
            {current}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PROVINCES.map((p, i) => (
              <button
                key={p}
                type="button"
                onClick={() => answer(p)}
                className={`h-16 rounded-xl text-white font-bold text-lg ${COLORS[i]}`}
              >
                <kbd className="hidden md:inline mr-2 text-sm opacity-70 font-sans">
                  {i + 1}
                </kbd>
                {p}
              </button>
            ))}
          </div>
        </>
      )}

      {finished && (
        <div className="flex flex-col gap-3">
          <p className="text-lg font-semibold text-center">
            {score} acerto{score === 1 ? "" : "s"} en {DURATION} segundos
            {mistakes.length
              ? ` e ${mistakes.length} fallo${mistakes.length === 1 ? "" : "s"}`
              : ""}
            .
          </p>
          {mistakes.length > 0 && (
            <ul className="flex flex-col gap-1 text-sm">
              {mistakes.map((m) => (
                <li key={m.name} className="bg-red-100 text-blue-950 rounded-lg px-3 py-1.5">
                  <strong>{m.name}</strong> está en {provinceOf.get(m.name)}, non
                  en {m.guess}.
                </li>
              ))}
            </ul>
          )}
          <Stats game={STORAGE_KEY} won={score >= GOOD_SCORE} />
          <ShareResult text={shareText} />
          <p className="text-center">Novo contrarreloxo en {nextChallenge}.</p>
        </div>
      )}
    </div>
  );
}

export default Provincias;
