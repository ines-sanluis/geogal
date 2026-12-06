import { useMemo } from "react";
import Quiz, { Question } from "../../components/Quiz";
import { dailyRandom, shuffle } from "../../utils/date";
import REFRANS from "./data";

const ROUNDS = 5;
const OPTIONS = 4;

function Refrans() {
  const questions = useMemo<Question[]>(() => {
    const random = dailyRandom("refrans");
    const chosen = shuffle(REFRANS, random).slice(0, ROUNDS);
    return chosen.map(([start, end]) => {
      // Wrong endings come from other proverbs
      const others = shuffle(
        REFRANS.filter(([, e]) => e !== end).map(([, e]) => e),
        random
      ).slice(0, OPTIONS - 1);
      return {
        prompt: <>«{start}...»</>,
        options: shuffle([end, ...others], random),
        answer: end,
        explanation: (
          <>
            «{start}, <strong>{end}</strong>».
          </>
        ),
      };
    });
  }, []);

  return (
    <Quiz
      title="Refráns"
      description="Remata os refráns galegos. Cinco cada día: canto sabes da sabedoría popular?"
      storageKey="xeo-gal-refrans"
      shareTitle="📜 Refráns"
      questions={questions}
    />
  );
}

export default Refrans;
