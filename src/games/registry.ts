// Every game in the center, in the order they are shown in the menu
export interface GameInfo {
  path: string;
  emoji: string;
  title: string;
  short: string;
  description: string;
  // localStorage key of today's progress (route game uses its own format)
  storageKey: string;
  category: "Palabras" | "Xeografía" | "Lingua e cultura";
}

const GAMES: GameInfo[] = [
  {
    path: "/palabra",
    emoji: "🔤",
    title: "Palabra do día",
    short: "Palabra",
    description: "Adiviña a palabra galega de cinco letras en seis intentos.",
    storageKey: "xeo-gal-palabra",
    category: "Palabras",
  },
  {
    path: "/escaleira",
    emoji: "🪜",
    title: "Escaleira",
    short: "Escaleira",
    description:
      "Vai dunha palabra a outra cambiando unha soa letra en cada chanzo.",
    storageKey: "xeo-gal-escaleira",
    category: "Palabras",
  },
  {
    path: "/grupos",
    emoji: "🧩",
    title: "Catro grupos",
    short: "Grupos",
    description:
      "Dezaseis palabras, catro grupos. Atopa o que teñen en común sen caer nas trampas.",
    storageKey: "xeo-gal-grupos",
    category: "Palabras",
  },
  {
    path: "/sopa",
    emoji: "🔎",
    title: "Sopa de letras",
    short: "Sopa",
    description: "Atopa as palabras agochadas do tema do día.",
    storageKey: "xeo-gal-sopa",
    category: "Palabras",
  },
  {
    path: "/ruta",
    emoji: "🧭",
    title: "A ruta máis curta",
    short: "Ruta",
    description:
      "Vai dun concello a outro pasando polo menor número de concellos.",
    storageKey: "xeo-gal-last-gameplay",
    category: "Xeografía",
  },
  {
    path: "/concello",
    emoji: "📍",
    title: "Concello misterioso",
    short: "Concello",
    description:
      "Descobre o concello pola súa silueta, coa distancia e a dirección como pistas.",
    storageKey: "xeo-gal-concello",
    category: "Xeografía",
  },
  {
    path: "/provincias",
    emoji: "⏱️",
    title: "Contrarreloxo de provincias",
    short: "Provincias",
    description:
      "Un minuto para situar cantos concellos poidas na súa provincia.",
    storageKey: "xeo-gal-provincias",
    category: "Xeografía",
  },
  {
    path: "/rios",
    emoji: "🏞️",
    title: "Ríos e montes",
    short: "Ríos e montes",
    description: "Desembocaduras, serras e cumios: canto coñeces a xeografía galega?",
    storageKey: "xeo-gal-rios",
    category: "Xeografía",
  },
  {
    path: "/enxebrismos",
    emoji: "🗣️",
    title: "Enxebrismos",
    short: "Enxebrismos",
    description: "Escolle a forma galega correcta e despídete dos castelanismos.",
    storageKey: "xeo-gal-enxebrismos",
    category: "Lingua e cultura",
  },
  {
    path: "/refrans",
    emoji: "📜",
    title: "Refráns",
    short: "Refráns",
    description: "Descobre a palabra que lles falta aos refráns da tradición.",
    storageKey: "xeo-gal-refrans-v2",
    category: "Lingua e cultura",
  },
];

export default GAMES;
