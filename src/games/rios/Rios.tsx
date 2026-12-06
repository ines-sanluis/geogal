import { useMemo } from "react";
import Quiz, { Question } from "../../components/Quiz";
import { dailyRandom, shuffle } from "../../utils/date";
import { Fact, MOUNTAINS, RIVERS } from "./data";

const RIVER_QUESTIONS = 4;
const MOUNTAIN_QUESTIONS = 2;

function Rios() {
  const questions = useMemo<Question[]>(() => {
    const random = dailyRandom("rios");
    const toQuestion = ([prompt, answer, ...wrong]: Fact): Question => ({
      prompt,
      answer,
      options: shuffle([answer, ...wrong], random),
      explanation: (
        <>
          {prompt} <strong>{answer}</strong>.
        </>
      ),
    });
    return shuffle(
      [
        ...shuffle(RIVERS, random).slice(0, RIVER_QUESTIONS),
        ...shuffle(MOUNTAINS, random).slice(0, MOUNTAIN_QUESTIONS),
      ],
      random
    ).map(toQuestion);
  }, []);

  return (
    <Quiz
      title="Ríos e montes"
      description="Seis preguntas cada día sobre os ríos, as serras e os cumios de Galicia."
      storageKey="xeo-gal-rios"
      shareTitle="🏞️ Ríos e montes"
      questions={questions}
    />
  );
}

export default Rios;
