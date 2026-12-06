import { Link } from "react-router-dom";
import GAMES, { GameInfo } from "../games/registry";
import { playedToday } from "../utils/played";
import useTimeUntilMidnight from "../hooks/useTimeUntilMidnight";

const CATEGORIES: GameInfo["category"][] = [
  "Palabras",
  "Xeografía",
  "Lingua e cultura",
];

function Home() {
  const timeLeft = useTimeUntilMidnight();
  const done = GAMES.filter(playedToday).length;

  return (
    <section className="flex flex-col gap-6 w-full max-w-3xl p-3">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Xogos en galego</h1>
        <p>
          Retos diarios para exercitar a mente coa nosa lingua e o noso
          territorio. Todo o mundo xoga o mesmo reto cada día.
        </p>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">
              Hoxe xogaches {done} de {GAMES.length}
            </span>
            <span>Novos retos en {timeLeft}</span>
          </div>
          <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
            <div
              className="h-full bg-teal-500 transition-all"
              style={{ width: `${(done / GAMES.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {CATEGORIES.map((category) => (
        <div key={category} className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">{category}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {GAMES.filter((g) => g.category === category).map((game) => {
              const played = playedToday(game);
              return (
                <li key={game.path}>
                  <Link
                    to={game.path}
                    className={`flex gap-3 items-start h-full p-4 rounded-xl border-2 text-blue-950 hover:border-blue-500 hover:shadow-md transition ${
                      played
                        ? "border-teal-300 bg-teal-50"
                        : "border-blue-200 bg-blue-50"
                    }`}
                  >
                    <span className="text-3xl" aria-hidden>
                      {game.emoji}
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="text-lg font-bold leading-tight">
                        {game.title}
                      </span>
                      <span className="text-sm">{game.description}</span>
                      <span
                        className={`text-xs font-semibold ${
                          played ? "text-teal-700" : "text-blue-600"
                        }`}
                      >
                        {played ? "✔ Xogado hoxe" : "Xogar →"}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default Home;
