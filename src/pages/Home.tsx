import { Link } from "react-router-dom";
import { getTodayString, loadDaily } from "../utils/date";

interface GameInfo {
  path: string;
  emoji: string;
  title: string;
  description: string;
  storageKey?: string;
}

const GAMES: GameInfo[] = [
  {
    path: "/ruta",
    emoji: "🧭",
    title: "A ruta máis curta",
    description:
      "Vai dun concello a outro pasando polo menor número de concellos.",
  },
  {
    path: "/palabra",
    emoji: "🔤",
    title: "Palabra do día",
    description: "Adiviña a palabra galega de cinco letras en seis intentos.",
    storageKey: "xeo-gal-palabra",
  },
  {
    path: "/concello",
    emoji: "📍",
    title: "Concello misterioso",
    description:
      "Descobre o concello pola súa silueta, coa distancia e a dirección como pistas.",
    storageKey: "xeo-gal-concello",
  },
  {
    path: "/grupos",
    emoji: "🧩",
    title: "Catro grupos",
    description:
      "Dezaseis palabras, catro grupos. Atopa o que teñen en común sen caer nas trampas.",
    storageKey: "xeo-gal-grupos",
  },
  {
    path: "/enxebrismos",
    emoji: "🗣️",
    title: "Enxebrismos",
    description: "Escolle a forma galega correcta e despídete dos castelanismos.",
    storageKey: "xeo-gal-enxebrismos",
  },
  {
    path: "/refrans",
    emoji: "📜",
    title: "Refráns",
    description: "Remata os refráns da sabedoría popular galega.",
    storageKey: "xeo-gal-refrans",
  },
];

// The route game keeps its own storage format
function routePlayedToday() {
  try {
    const raw = localStorage.getItem("xeo-gal-last-gameplay");
    const today = getTodayString();
    if (!raw) return false;
    const game = JSON.parse(raw);
    return game.date === today && game.isGameOver;
  } catch {
    return false;
  }
}

function isDone(game: GameInfo) {
  if (!game.storageKey) return routePlayedToday();
  // Each game stores its progress as a list (guesses, answers, attempts)
  const state = loadDaily<Record<string, unknown[]>>(game.storageKey);
  return !!state && Object.values(state).some((v) => v.length > 0);
}

function Home() {
  return (
    <section className="flex flex-col gap-4 w-full md:max-w-[60vh] p-2">
      <div>
        <h1 className="text-3xl font-bold">Xogos en galego</h1>
        <p>
          Retos diarios para exercitar a mente coa nosa lingua e o noso
          territorio. Un novo reto de cada xogo cada día.
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {GAMES.map((game) => (
          <li key={game.path}>
            <Link
              to={game.path}
              className="flex flex-col gap-1 h-full p-4 rounded-xl border-2 border-blue-200 bg-blue-50 text-blue-950 hover:border-blue-500 hover:shadow-md transition"
            >
              <span className="text-3xl" aria-hidden>
                {game.emoji}
              </span>
              <span className="text-lg font-bold flex justify-between gap-2">
                {game.title}
                {isDone(game) && (
                  <span className="text-sm font-semibold text-teal-600">
                    ✔ Xogado hoxe
                  </span>
                )}
              </span>
              <span className="text-sm">{game.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Home;
