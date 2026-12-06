import { compareStrings, isStringInArray } from "../utils/compareString";
import React from "react";
import { toast } from "react-toastify";

const GuessInput = ({
  start,
  end,
  onGuess,
  alreadyGuessed,
  isGameOver,
  suggestions,
}: {
  start: string;
  end: string;
  onGuess: (municipality: string) => void;
  alreadyGuessed: string[];
  isGameOver: boolean;
  suggestions: string[];
}) => {
  const [rawGuess, setCurrentGuess] = React.useState("");

  const handleSubmit = () => {
    if (isGameOver) {
      return;
    }
    const currentGuess = rawGuess.trim();
    if (currentGuess) {
      const isAlreadyGuessed = isStringInArray(alreadyGuessed, currentGuess);
      if (isAlreadyGuessed) {
        toast.warning("Xa tes a " + currentGuess + " na túa ruta.");
        return;
      } else if (
        compareStrings(currentGuess, start) ||
        compareStrings(currentGuess, end)
      ) {
        toast.error("Non podes empregar os concellos obxectivo");
        return;
      } else if (!isStringInArray(suggestions, currentGuess)) {
        toast.error("Non recoñezo ese concello.");
        return;
      } else {
        onGuess(currentGuess);
        setCurrentGuess("");
      }
    }
  };

  return (
    <div
      className={`flex flex-col items-center transition-opacity duration-300
        ${isGameOver ? "opacity-70" : "opacity-100"}
        `}
    >
      <div className="relative text-blue-950 flex items-center relative w-full border border-blue-200 rounded-lg shadow-md">
        <input
          className={`rounded-l-lg h-12 px-3 w-full ${
            isGameOver
              ? "bg-blue-100 cursor-not-allowed"
              : "cursor-pointer bg-blue-50"
          }
            `}
          type="text"
          disabled={isGameOver}
          value={rawGuess}
          onChange={(e) => setCurrentGuess(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "OK") {
              handleSubmit();
            }
          }}
          placeholder="Escribe o nome dun concello..."
          list={"suggestions"}
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isGameOver}
          className="h-12 px-4 rounded-r-lg font-semibold text-blue-50 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Engadir
        </button>
        <datalist id="suggestions">
          {suggestions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </datalist>
      </div>
    </div>
  );
};

export default GuessInput;
