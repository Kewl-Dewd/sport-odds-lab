import { describe, expect, it } from "vitest";
import { simulateBets, simulateRun } from "./betSimulator";

const defaults = { winRatePct: 50, americanOdds: -110, stake: 10, stakeMode: "dollars" as const, bets: 50, startingBankroll: 1000 };

describe("bet simulator", () => {
  it("runs the bets 100 times and reports average, lowest, highest, ahead and broke", () => {
    const r = simulateBets(defaults)!;
    expect(r.runs).toBe(100);
    expect(r.lowest).toBeLessThanOrEqual(r.average);
    expect(r.highest).toBeGreaterThanOrEqual(r.average);
    expect(r.ahead).toBeGreaterThanOrEqual(0);
    expect(r.ahead).toBeLessThanOrEqual(100);
    expect(r.broke).toBe(0); // 50 losses of $10 cannot empty $1,000
  });
  it("always winning at -110 pays $9.09 per $10 bet", () => {
    const r = simulateBets({ ...defaults, winRatePct: 100 })!;
    expect(r.average).toBeCloseTo(1000 + 50 * (10 * 100 / 110), 2);
    expect(r.ahead).toBe(100);
  });
  it("always losing ends below the start, and broke means the bankroll is below one stake", () => {
    const r = simulateBets({ ...defaults, winRatePct: 0, stake: 100, bets: 20 })!;
    expect(r.highest).toBe(0);
    expect(r.ahead).toBe(0);
    expect(r.broke).toBe(100);
  });
  it("percent stakes are taken from the current bankroll", () => {
    // Lose 10% twice: 1000 -> 900 -> 810.
    expect(simulateRun({ ...defaults, winRatePct: 0, stake: 10, stakeMode: "percent", bets: 2 }).final).toBeCloseTo(810);
  });
  it("rejects impossible inputs", () => {
    expect(simulateBets({ ...defaults, americanOdds: 50 })).toBeNull();
    expect(simulateBets({ ...defaults, winRatePct: 120 })).toBeNull();
  });
});
