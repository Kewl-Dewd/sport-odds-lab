import { beforeEach, describe, expect, it } from "vitest";
import { keepCurrentGames, readSavedBoard, saveBoard } from "./savedBoard";
import type { Market } from "@/lib/tradingEngine";

const game = (id: string, startTime: string) => ({ id, startTime }) as unknown as Market;

describe("saved board", () => {
  beforeEach(() => localStorage.clear());

  it("shows the last saved board, without games that are over", () => {
    const soon = new Date(Date.now() + 2 * 3600_000).toISOString();
    const over = new Date(Date.now() - 5 * 3600_000).toISOString();
    saveBoard([game("usa-nhl-1", soon), game("usa-nhl-2", over)]);
    expect(readSavedBoard().map((m) => m.id)).toEqual(["usa-nhl-1"]);
  });

  it("is empty before any board has been saved", () => {
    expect(readSavedBoard()).toEqual([]);
    expect(keepCurrentGames([game("x", "not a date")])).toEqual([]);
  });
});
