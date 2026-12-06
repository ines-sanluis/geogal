// Get today's date in YYYY-MM-DD format
export const getTodayString = (): string => {
  const options = {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  } as const;
  const date = new Intl.DateTimeFormat("en-GB", options).format(new Date());
  return date.split("/").reverse().join("-"); // Format as YYYY-MM-DD
};

// Deterministic index for today's daily challenge. `salt` lets each game get
// a different pick from the same date.
export const getDailyIndex = (length: number, salt = ""): number => {
  const seed = getTodayString() + salt;
  const hash = Array.from(seed).reduce(
    (h, char) => (h << 5) - h + char.charCodeAt(0),
    0
  );
  return Math.abs(hash) % length;
};

// Number of the daily challenge since the launch of the game center
export const getDayNumber = (): number => {
  const start = Date.UTC(2026, 11, 1);
  const [y, m, d] = getTodayString().split("-").map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - start) / 86400000) + 1;
};

// Read/write a game's state for today in localStorage
export function loadDaily<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.date === getTodayString() ? (parsed.state as T) : null;
  } catch {
    return null;
  }
}

export function saveDaily<T>(key: string, state: T) {
  localStorage.setItem(
    key,
    JSON.stringify({ date: getTodayString(), state })
  );
}

// Seeded pseudo-random generator (mulberry32) so every player gets the same
// daily order. Different salts give independent sequences.
export const dailyRandom = (salt: string): (() => number) => {
  let a = getDailyIndex(2 ** 31 - 1, salt) + 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
