// The last board the feed returned, kept on this device so the Odds Board can
// show games at once while the feed syncs in the background.
import type { Market } from "@/lib/tradingEngine";

const KEY = "sml.board.v1";
/** A saved game is dropped three hours after it started. */
const STALE_MS = 3 * 60 * 60 * 1000;

export function keepCurrentGames<T extends { startTime: string }>(games: T[], now = Date.now()): T[] {
  return games.filter((g) => {
    const start = new Date(g.startTime).getTime();
    return Number.isFinite(start) && start > now - STALE_MS;
  });
}

export function saveBoard(markets: Market[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), markets }));
  } catch {
    // Storage full or blocked: the board still loads from the feed.
  }
}

export function readSavedBoard(): Market[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { markets?: Market[] };
    return Array.isArray(parsed.markets) ? keepCurrentGames(parsed.markets) : [];
  } catch {
    return [];
  }
}
