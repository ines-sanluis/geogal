import { getTodayString } from "./date";

export interface GameStats {
  played: number;
  won: number;
  streak: number;
  maxStreak: number;
  // Last day a result was recorded (YYYY-MM-DD, Europe/Madrid)
  last?: string;
}

const EMPTY: GameStats = { played: 0, won: 0, streak: 0, maxStreak: 0 };
const key = (game: string) => `xeo-gal-stats-${game}`;

export function getStats(game: string): GameStats {
  try {
    const raw = localStorage.getItem(key(game));
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

function previousDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const prev = new Date(Date.UTC(y, m - 1, d - 1));
  return prev.toISOString().slice(0, 10);
}

// Record today's result once. The streak counts consecutive days won.
export function recordResult(game: string, won: boolean): GameStats {
  const today = getTodayString();
  const stats = getStats(game);
  if (stats.last === today) return stats;
  const continues = stats.last === previousDay(today);
  const streak = won ? (continues ? stats.streak + 1 : 1) : 0;
  const next: GameStats = {
    played: stats.played + 1,
    won: stats.won + (won ? 1 : 0),
    streak,
    maxStreak: Math.max(stats.maxStreak, streak),
    last: today,
  };
  localStorage.setItem(key(game), JSON.stringify(next));
  return next;
}
