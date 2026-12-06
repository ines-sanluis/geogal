import React, { useEffect, useMemo, useState } from "react";
import * as d3 from "d3";
import { Feature } from "geojson";
import confetti from "canvas-confetti";
import { toast } from "react-toastify";
import { municipalitiesData } from "../../data/municipalities-wgs84";
import { compareStrings } from "../../utils/compareString";
import {
  getDailyIndex,
  getDayNumber,
  loadDaily,
  saveDaily,
} from "../../utils/date";
import useTimeUntilMidnight from "../../hooks/useTimeUntilMidnight";
import ShareResult from "../../components/ShareResult";
import Stats from "../../components/Stats";
import { Link } from "react-router-dom";

const STORAGE_KEY = "xeo-gal-concello";
const MAX_ATTEMPTS = 6;
const EARTH_RADIUS_KM = 6371;
// Roughly the largest distance between two municipalities in Galicia
const MAX_DISTANCE_KM = 260;
const ARROWS = ["⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️"];

const features = municipalitiesData.features;
const nameOf = (f: Feature) => f.properties?.NAMEUNIT as string;
const names = features.map(nameOf).sort((a, b) => a.localeCompare(b, "gl"));
const centroids = new Map(
  features.map((f) => [nameOf(f), d3.geoCentroid(f)] as const)
);

function distanceKm(a: string, b: string) {
  return d3.geoDistance(centroids.get(a)!, centroids.get(b)!) * EARTH_RADIUS_KM;
}

// Compass arrow pointing from `from` towards `to`
function direction(from: string, to: string) {
  const [lon1, lat1] = centroids.get(from)!.map((v) => (v * Math.PI) / 180);
  const [lon2, lat2] = centroids.get(to)!.map((v) => (v * Math.PI) / 180);
  const y = Math.sin(lon2 - lon1) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1);
  const bearing = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return ARROWS[Math.round(bearing / 45) % 8];
}

function Silhouette({ feature }: { feature: Feature }) {
  const size = 260;
  const path = useMemo(() => {
    const projection = d3
      .geoMercator()
      .fitExtent(
        [
          [10, 10],
          [size - 10, size - 10],
        ],
        feature
      );
    return d3.geoPath(projection)(feature) || "";
  }, [feature]);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[260px] h-[260px] bg-blue-50 border border-blue-200 rounded-lg shadow-md"
      aria-label="Silueta do concello misterioso"
    >
      <path d={path} className="fill-slate-600" />
    </svg>
  );
}

interface ConcelloState {
  guesses: string[];
}

function Concello() {
  const [answer] = useState(() =>
    nameOf(features[getDailyIndex(features.length, "concello")])
  );
  const answerFeature = features.find((f) => nameOf(f) === answer)!;
  const [guesses, setGuesses] = useState<string[]>(
    () => loadDaily<ConcelloState>(STORAGE_KEY)?.guesses || []
  );
  const [input, setInput] = useState("");
  const timeLeft = useTimeUntilMidnight();

  const hasWon = guesses.includes(answer);
  const isGameOver = hasWon || guesses.length >= MAX_ATTEMPTS;
  const wrong = guesses.filter((g) => g !== answer).length;

  useEffect(() => {
    saveDaily<ConcelloState>(STORAGE_KEY, { guesses });
  }, [guesses]);

  const submit = () => {
    if (isGameOver) return;
    const name = names.find((n) => compareStrings(n, input.trim()));
    if (!name) {
      toast.error("Non recoñezo ese concello.");
      return;
    }
    if (guesses.includes(name)) {
      toast.warning(`Xa probaches ${name}.`);
      return;
    }
    setGuesses([...guesses, name]);
    setInput("");
    if (name === answer) {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
    }
  };

  const proximity = (name: string) =>
    Math.max(
      0,
      Math.round(100 - (distanceKm(name, answer) / MAX_DISTANCE_KM) * 100)
    );

  const shareText = () => {
    const lines = guesses.map((g) =>
      g === answer
        ? "🎯"
        : `${direction(g, answer)} ${Math.round(distanceKm(g, answer))} km`
    );
    return `📍 Concello misterioso #${getDayNumber()} ${
      hasWon ? guesses.length : "X"
    }/${MAX_ATTEMPTS}\n${lines.join("\n")}`;
  };

  return (
    <div className="flex flex-col gap-3 w-full md:max-w-[45vh] p-2 items-center">
      <div className="w-full">
        <h2 className="text-2xl font-bold">Concello misterioso</h2>
        <p className="text-sm">
          Que concello galego ten esta forma? Tes {MAX_ATTEMPTS} intentos. Cada
          intento indícache a distancia e a dirección cara ao concello
          misterioso.
        </p>
      </div>

      <Silhouette feature={answerFeature} />

      {!isGameOver && (
        <div className="flex w-full border border-blue-200 rounded-lg shadow-md">
          <input
            className="rounded-l-lg h-12 px-3 w-full bg-blue-50 text-blue-950"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Escribe o nome dun concello..."
            list="concellos-misterioso"
          />
          <datalist id="concellos-misterioso">
            {names.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          <button
            type="button"
            onClick={submit}
            className="h-12 px-4 rounded-r-lg font-semibold text-blue-50 bg-blue-500 hover:bg-blue-600"
          >
            Probar
          </button>
        </div>
      )}

      <ul className="flex flex-col gap-1.5 w-full">
        {guesses.map((g) => (
          <li
            key={g}
            className={`grid grid-cols-[1fr_auto_auto_auto] gap-3 items-center px-3 py-2 rounded-lg text-blue-950 ${
              g === answer ? "bg-green-100 font-semibold" : "bg-blue-100"
            }`}
          >
            <span>{g}</span>
            <span>{g === answer ? "" : `${Math.round(distanceKm(g, answer))} km`}</span>
            <span>{g === answer ? "🎯" : direction(g, answer)}</span>
            <span className="w-12 text-right">{proximity(g)}%</span>
          </li>
        ))}
        {Array.from({ length: MAX_ATTEMPTS - guesses.length }, (_, i) => (
          <li key={`empty-${i}`} className="h-10 rounded-lg bg-blue-50 border border-blue-100" />
        ))}
      </ul>

      {!isGameOver && wrong >= 2 && (
        <div className="w-full text-sm flex flex-col gap-1">
          {wrong >= 2 && (
            <p>🌍 Pista: está na provincia de {answerFeature.properties?.PROVINCIA}.</p>
          )}
          {wrong >= 4 && <p>🔠 Pista: comeza por «{answer[0]}».</p>}
        </div>
      )}

      {isGameOver && (
        <div className="w-full flex flex-col gap-2 text-center">
          <p className="text-lg font-semibold">
            {hasWon
              ? `Parabéns! Atopáchelo en ${guesses.length} intento${
                  guesses.length === 1 ? "" : "s"
                }.`
              : "Esta vez non puido ser."}
          </p>
          <p>
            O concello era <span className="font-bold">{answer}</span> (
            {answerFeature.properties?.PROVINCIA}).
          </p>
          <Stats game={STORAGE_KEY} won={hasWon} />
          <ShareResult text={shareText} />
          <Link
            to="/concellos"
            className="text-blue-600 font-semibold hover:underline"
          >
            Ver a lista de concellos
          </Link>
          <p>Próximo concello en {timeLeft}.</p>
        </div>
      )}
    </div>
  );
}

export default Concello;
