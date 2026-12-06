import React, { useCallback, useEffect } from "react";
import confetti from "canvas-confetti";
import { municipalitiesData as geojsonData } from "../data/municipalities-wgs84";
import { getSuggestions } from "../utils/findShortestRoute";
import Map from "./Map";
import Hints from "./Hints";
import GuessInput from "./GuessInput";
import Heading from "./Heading";
import Results from "./Results";
import validatePath, { toCanonicalName } from "../utils/validatePath";
import Guesses from "./Guesses";
import Learn from "./Learn";
import getGame, {
  saveSolution,
  saveGuesses,
  saveResult,
} from "../utils/gameplay";
import getHints from "../utils/hints";
import { areDifferentSolutions } from "../utils/compareString";

const BestRoute = () => {
  // Read the stored/daily game only once, not on every render
  const [gameplay] = React.useState(getGame);
  const startPoint = gameplay.start;
  const endPoint = gameplay.end;
  const officialSolution = gameplay.officialSolution || [];
  const [userSolution, setUserSolution] = React.useState<string[] | undefined>(
    undefined
  );
  const [usedHints, setUsedHints] = React.useState(gameplay.usedHints || 0);
  const [isGameOver, setIsGameOver] = React.useState(
    gameplay.isGameOver || false
  );
  const [alreadyGuessed, setAlreadyGuessed] = React.useState<string[]>(
    gameplay.guesses || []
  );
  const [hasWon, setHasWon] = React.useState(gameplay.hasWon || false);
  const [panel, setPanel] = React.useState<"help" | "list" | null>(null);
  // Remember if the game was already finished when the page loaded, so we
  // don't throw confetti again on every reload
  const wasGameOverOnLoad = React.useRef(gameplay.isGameOver || false);
  // Municipalities between start and end in the shortest route, plus margin
  const maxGuesses = Math.max(0, officialSolution.length - 2) + 5;
  const suggestions = React.useMemo(
    () => getSuggestions(startPoint, endPoint),
    [startPoint, endPoint]
  );

  useEffect(() => {
    if (officialSolution.length > 0) {
      saveSolution(startPoint, endPoint, officialSolution, userSolution);
    }
  }, [officialSolution, userSolution, startPoint, endPoint]);

  const onHintClick = useCallback(() => {
    setUsedHints((hints) => {
      saveGuesses(alreadyGuessed, hints + 1);
      return hints + 1;
    });
  }, [alreadyGuessed]);

  function launchConfetti() {
    // Left edge
    confetti({
      particleCount: 100,
      angle: 60,
      spread: 90,
      origin: { x: 0 },
      colors: ["#22d3ee", "#38bdf8", "#2dd4bf", "#60a5fa"],
    });
    // Right edge
    confetti({
      particleCount: 100,
      angle: 120,
      spread: 90,
      origin: { x: 1 },
      colors: ["#22d3ee", "#38bdf8", "#2dd4bf", "#60a5fa"],
    });
  }

  useEffect(() => {
    const result = validatePath(startPoint, endPoint, [
      startPoint,
      ...alreadyGuessed,
      endPoint,
    ]);
    if (result.valid && result.path) {
      if (areDifferentSolutions(result.path, officialSolution)) {
        setUserSolution(result.path);
      }
      if (!wasGameOverOnLoad.current) {
        launchConfetti();
      }
      setHasWon(true);
    }
    if (alreadyGuessed.length >= maxGuesses || result.valid) {
      setIsGameOver(true);
      saveResult(result.valid);
    }
  }, [alreadyGuessed, maxGuesses]);

  const onGuess = useCallback(
    (municipality: string) => {
      // Store the official name, whatever casing the user typed
      const name = toCanonicalName(municipality);
      if (name && suggestions.includes(name)) {
        setAlreadyGuessed((guessed: string[]) => {
          if (guessed.includes(name)) return guessed;
          const newGuesses = [...guessed, name];
          saveGuesses(newGuesses);
          return newGuesses;
        });
      }
    },
    [suggestions]
  );

  if (officialSolution.length === 0) {
    return <div>Parece que hoxe hai un problema...</div>;
  }

  return (
    <div className="flex flex-col gap-2 w-full md:max-w-[45vh] p-2">
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setPanel(panel === "list" ? null : "list")}
          aria-expanded={panel === "list"}
          className={`px-2.5 py-1 rounded-full text-sm font-semibold border-2 border-blue-300 ${
            panel === "list" ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-950"
          }`}
        >
          📚 Concellos
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "help" ? null : "help")}
          aria-expanded={panel === "help"}
          aria-label="Como se xoga"
          className={`w-8 h-8 rounded-full text-sm font-bold border-2 border-blue-300 ${
            panel === "help" ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-950"
          }`}
        >
          ?
        </button>
      </div>
      {panel === "help" && (
        <div className="text-sm bg-blue-50 text-blue-950 rounded-lg p-3 flex flex-col gap-1">
          <p>
            Escribe os concellos polos que pasarías para ir dun concello ao
            outro, cruzando só fronteiras entre concellos veciños. Gañas
            cando os concellos que escribiches forman un camiño completo.
          </p>
          <p>
            Tes un número limitado de intentos e podes pedir pistas, pero
            restan puntos.
          </p>
          <p className="text-xs opacity-70">
            Inspirado en{" "}
            <a
              href="https://travle.earth"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              travle.earth
            </a>
            .
          </p>
        </div>
      )}
      {panel === "list" && (
        <div className="bg-blue-50/50 rounded-lg p-2">
          <Learn embedded />
        </div>
      )}
      <h3 className="flex flex-wrap text-2xl font-semibold ">
        <span>Como podo ir de </span>
        <span className="ml-2 mr-2 font-bold px-2 py-0.5 rounded-lg bg-teal-500 text-blue-50">
          {startPoint}
        </span>
        <span className="mr-1">a</span>
        <span className="mr-1 font-bold px-2 py-0.5 rounded-lg bg-blue-500 text-blue-50">
          {endPoint}
        </span>
        <span>?</span>
      </h3>
      <Map
        data={geojsonData}
        startPoint={startPoint}
        endPoint={endPoint}
        alreadyGuessed={alreadyGuessed}
        isGameOver={isGameOver}
        solution={userSolution || officialSolution}
      />
      <Heading
        title="Adiviña a ruta máis curta"
        extraText={`${alreadyGuessed.length} / ${maxGuesses} intentos`}
      />
      <GuessInput
        start={startPoint}
        end={endPoint}
        onGuess={onGuess}
        alreadyGuessed={alreadyGuessed}
        isGameOver={isGameOver}
        suggestions={suggestions}
      />
      <Guesses
        alreadyGuessed={alreadyGuessed}
        solution={userSolution || officialSolution}
      />
      {isGameOver ? (
        <Results
          usedHints={usedHints}
          hasWon={hasWon}
          solution={userSolution || officialSolution}
          officialSolution={officialSolution}
          wasOfficialSolution={
            !areDifferentSolutions(userSolution, officialSolution)
          }
          guesses={alreadyGuessed}
        />
      ) : (
        <Hints
          hints={getHints(startPoint, endPoint, officialSolution)}
          shownHints={usedHints}
          onHintClick={onHintClick}
        />
      )}
    </div>
  );
};

export default BestRoute;
