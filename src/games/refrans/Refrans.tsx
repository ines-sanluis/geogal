import { useMemo } from "react";
import Quiz, { Question } from "../../components/Quiz";
import { dailyRandom, shuffle } from "../../utils/date";
import REFRANS from "./data";

const ROUNDS = 5;
const OPTIONS = 4;

// "Na casa do [ferreiro], coitelo de pau." -> before, word, after
function split(refran: string) {
  const match = refran.match(/^(.*)\[(.+?)\](.*)$/)!;
  return { before: match[1], word: match[2], after: match[3] };
}

function Refrans() {
  const questions = useMemo<Question[]>(() => {
    const random = dailyRandom("refrans");
    const parts = REFRANS.map(split);
    return shuffle(parts, random)
      .slice(0, ROUNDS)
      .map(({ before, word, after }) => {
        // Wrong options are the hidden words of other proverbs
        const others = shuffle(
          Array.from(new Set(parts.map((p) => p.word))).filter((w) => w !== word),
          random
        ).slice(0, OPTIONS - 1);
        return {
          prompt: (
            <>
              «{before}
              <span className="inline-block min-w-[4ch] border-b-2 border-blue-500 text-blue-500">
                {" ? "}
              </span>
              {after}»
            </>
          ),
          options: shuffle([word, ...others], random),
          answer: word,
          explanation: (
            <>
              «{before}
              <strong>{word}</strong>
              {after}»
            </>
          ),
        };
      });
  }, []);

  return (
    <Quiz
      title="Refráns"
      description="Que palabra falta? Cinco refráns da tradición galega cada día."
      storageKey="xeo-gal-refrans-v2"
      shareTitle="📜 Refráns"
      questions={questions}
      source={
        <>
          Refráns de{" "}
          <a
            className="underline"
            href="https://gl.wikiquote.org/wiki/Proverbios_galegos"
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikiquote
          </a>{" "}
          (CC BY-SA 4.0).
        </>
      }
    />
  );
}

export default Refrans;
