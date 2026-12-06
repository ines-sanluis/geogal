import { useMemo } from "react";
import Quiz, { Question } from "../../components/Quiz";
import { dailyRandom, shuffle } from "../../utils/date";
import PAIRS from "./data";

const ROUNDS = 10;

function Enxebrismos() {
  const questions = useMemo<Question[]>(() => {
    const random = dailyRandom("enxebrismos");
    return shuffle(PAIRS, random)
      .slice(0, ROUNDS)
      .map(([castelanismo, galego]) => ({
        prompt: "Cal é a forma correcta en galego?",
        options: shuffle([castelanismo, galego], random),
        answer: galego,
        explanation: (
          <>
            En galego dicimos <strong>{galego}</strong>, non{" "}
            <span className="line-through">{castelanismo}</span>.
          </>
        ),
      }));
  }, []);

  return (
    <Quiz
      title="Enxebrismos"
      description="Cada día, dez palabras. Escolle a forma enxebre e deixa atrás os castelanismos."
      storageKey="xeo-gal-enxebrismos"
      shareTitle="🗣️ Enxebrismos"
      questions={questions}
    />
  );
}

export default Enxebrismos;
