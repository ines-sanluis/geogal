import { getTodayString, loadDaily } from "./date";
import type { GameInfo } from "../games/registry";

// Whether the player has started today's challenge of a game
export function playedToday(game: GameInfo): boolean {
  try {
    if (game.path === "/ruta") {
      const raw = localStorage.getItem(game.storageKey);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      return saved.date === getTodayString() && (saved.guesses?.length ?? 0) > 0;
    }
    const state = loadDaily<Record<string, unknown>>(game.storageKey);
    return (
      !!state &&
      Object.values(state).some(
        (v) => (Array.isArray(v) && v.length > 0) || (typeof v === "number" && v > 0)
      )
    );
  } catch {
    return false;
  }
}
