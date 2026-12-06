import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { getDayNumber, loadDaily, saveDaily } from "../utils/date";
import useTimeUntilMidnight from "../hooks/useTimeUntilMidnight";
import ShareResult from "./ShareResult";
import Button from "./Button";
import Stats from "./Stats";
import useKeyboardShortcuts from "../hooks/useKeyboardShortcuts";

export interface Question {
  prompt: React.ReactNode;
  options: string[];
  answer: string;
  explanation?: React.ReactNode;
}

interface QuizState {
  answers: string[];
}

// Daily multiple choice quiz: one question at a time, with feedback after
// each answer and a shareable summary at the end.
function Quiz({
  title,
  description,
  storageKey,
  shareTitle,
  questions,
  source,
}: {
  title: string;
  description: React.ReactNode;
  storageKey: string;
  shareTitle: string;
  questions: Question[];
  source?: React.ReactNode;
}) {
  const [answers, setAnswers] = useState<string[]>(
    () => loadDaily<QuizState>(storageKey)?.answers || []
  );
  // The question being shown; stays on an answered one until "Seguinte"
  const [index, setIndex] = useState(() => {
    const saved = loadDaily<QuizState>(storageKey)?.answers.length || 0;
    return Math.min(saved, questions.length);
  });
  const timeLeft = useTimeUntilMidnight();

  const isFinished = index >= questions.length;
  const score = answers.filter((a, i) => a === questions[i].answer).length;

  useEffect(() => {
    saveDaily<QuizState>(storageKey, { answers });
  }, [answers, storageKey]);

  const choose = (option: string) => {
    if (answers.length > index) return;
    setAnswers([...answers, option]);
  };

  const next = () => {
    const nextIndex = index + 1;
    setIndex(nextIndex);
    if (nextIndex >= questions.length && score === questions.length) {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
    }
  };

  const shareText = () =>
    `${shareTitle} #${getDayNumber()} ${score}/${questions.length}\n${answers
      .map((a, i) => (a === questions[i].answer ? "🟩" : "🟥"))
      .join("")}`;

  const progress = (
    <div className="flex gap-1 w-full" aria-hidden>
      {questions.map((q, i) => (
        <div
          key={i}
          className={`h-2 flex-1 rounded-full ${
            i >= answers.length
              ? "bg-blue-100"
              : answers[i] === q.answer
              ? "bg-teal-500"
              : "bg-red-400"
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 w-full md:max-w-[45vh] p-2">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-sm">{description}</p>
      </div>
      {progress}

      {isFinished ? (
        <div className="flex flex-col gap-3">
          <p className="text-lg font-semibold text-center">
            {score === questions.length
              ? "Perfecto! Acertaches todas."
              : `Acertaches ${score} de ${questions.length}.`}
          </p>
          <ul className="flex flex-col gap-2">
            {questions.map((q, i) => (
              <li
                key={i}
                className={`p-2 rounded-lg text-blue-950 text-sm ${
                  answers[i] === q.answer ? "bg-green-100" : "bg-red-100"
                }`}
              >
                {answers[i] === q.answer ? "✅ " : "❌ "}
                {q.explanation || q.answer}
              </li>
            ))}
          </ul>
          <Stats game={storageKey} won={score * 2 >= questions.length} />
          <ShareResult text={shareText} />
          <p className="text-center">Novo reto en {timeLeft}.</p>
        </div>
      ) : (
        <QuestionCard
          key={index}
          number={index + 1}
          total={questions.length}
          question={questions[index]}
          chosen={answers[index]}
          onChoose={choose}
          onNext={next}
          isLast={index === questions.length - 1}
        />
      )}
      {source && <p className="text-xs opacity-70">{source}</p>}
    </div>
  );
}

function QuestionCard({
  number,
  total,
  question,
  chosen,
  onChoose,
  onNext,
  isLast,
}: {
  number: number;
  total: number;
  question: Question;
  chosen?: string;
  onChoose: (option: string) => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const answered = chosen !== undefined;

  // 1, 2, 3... choose an option; Enter or space go to the next question
  useKeyboardShortcuts((key) => {
    const n = Number(key);
    if (!answered && n >= 1 && n <= question.options.length) {
      onChoose(question.options[n - 1]);
      return true;
    }
    if (answered && (key === "Enter" || key === " ")) {
      onNext();
      return true;
    }
    return false;
  });

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold">
        Pregunta {number} de {total}
      </p>
      <div className="text-xl font-semibold">{question.prompt}</div>
      <div className="flex flex-col gap-2">
        {question.options.map((option, i) => {
          let style =
            "bg-blue-50 border-blue-200 hover:border-blue-500 text-blue-950 cursor-pointer";
          if (answered && option === question.answer) {
            style = "bg-teal-500 border-teal-500 text-white";
          } else if (answered && option === chosen) {
            style = "bg-red-400 border-red-400 text-white";
          } else if (answered) {
            style = "bg-blue-50 border-blue-100 text-blue-950 opacity-60";
          }
          return (
            <button
              key={option}
              type="button"
              // Not `disabled`: browsers grey out the text of disabled buttons
              aria-disabled={answered}
              onClick={() => !answered && onChoose(option)}
              className={`text-left px-4 py-3 rounded-lg border-2 font-semibold transition-colors ${
                answered ? "cursor-default" : ""
              } ${style}`}
            >
              <kbd className="hidden md:inline-flex mr-3 w-6 h-6 items-center justify-center rounded border border-current text-xs opacity-60 font-sans">
                {i + 1}
              </kbd>
              {option}
            </button>
          );
        })}
      </div>
      {answered && (
        <>
          {question.explanation && (
            <p className="text-sm">
              {chosen === question.answer ? "✅ " : "❌ "}
              {question.explanation}
            </p>
          )}
          <Button
            text={isLast ? "Ver resultado ⏎" : "Seguinte ⏎"}
            disabled={false}
            onClick={onNext}
          />
        </>
      )}
    </div>
  );
}

export default Quiz;
