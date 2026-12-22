import { describe, expect, it } from "vitest";
import { balanceFromBets, computeBalance } from "./balances";

const bet = (status: string, stake: number, odds: number, payout: number | null = null) => ({
  status,
  stake,
  odds_decimal: odds,
  potential_payout: stake * odds,
  payout,
});

describe("balances", () => {
  it("open stakes come out of cash but are not losses", () => {
    const b = balanceFromBets([bet("open", 200, 1.5), bet("open", 10, 1.909)], 1000);
    expect(b.availableCash).toBe(790);
    expect(b.openStakes).toBe(210);
    expect(b.potentialPayout).toBe(319.09);
    expect(b.settledPnl).toBe(0);
    expect(b.roiPct).toBeNull();
    expect(b.profitPerBet).toBeNull();
  });

  it("cash = start − open stakes − losing stakes + profit on wins", () => {
    const b = balanceFromBets(
      [bet("open", 50, 2), bet("lost", 100, 2, 0), bet("won", 100, 2.5, 250)],
      1000,
    );
    // 1000 − 50 − 100 + 150
    expect(b.availableCash).toBe(1000);
    expect(b.settledPnl).toBe(50);
    expect(b.roiPct).toBe(25);
    expect(b.profitPerBet).toBe(25);
    expect(b.winRatePct).toBe(50);
  });

  it("pushes and voids return the stake, even with no payout recorded", () => {
    const b = balanceFromBets([bet("push", 100, 1.9, 100), bet("void", 40, 1.9)], 1000);
    expect(b.availableCash).toBe(1000);
    expect(b.settledPnl).toBe(0);
    expect(b.winRatePct).toBeNull();
  });

  it("lists void bets but leaves them out of the record, win rate and ROI", () => {
    const b = balanceFromBets(
      [bet("won", 100, 2, 200), bet("lost", 100, 2, 0), bet("push", 50, 1.9, 50), bet("void", 1000, 1.9, 1000)],
      1000,
    );
    expect(b.betCount).toBe(4);
    expect(b.settledCount).toBe(3);
    expect(b.voids).toBe(1);
    expect(b.pushes).toBe(1);
    expect(b.settledStake).toBe(250);
    expect(b.winRatePct).toBe(50);
    expect(b.roiPct).toBe(0);
    expect(b.availableCash).toBe(1000);
  });

  it("has no ROI or win rate when only void bets exist", () => {
    const b = balanceFromBets([bet("void", 40, 1.9, 40)], 1000);
    expect(b.settledCount).toBe(0);
    expect(b.roiPct).toBeNull();
    expect(b.winRatePct).toBeNull();
  });

  it("gives the same answer from bet rows and from server totals", () => {
    const fromBets = balanceFromBets([bet("open", 25, 2), bet("won", 100, 1.5, 150)], 1000);
    const fromTotals = computeBalance({
      startingBankroll: 1000,
      openStake: 25,
      openPotentialPayout: 50,
      settledStake: 100,
      settledReturned: 150,
      betCount: 2,
      settledCount: 1,
      wins: 1,
      losses: 0,
      pushes: 0,
      voids: 0,
    });
    expect(fromTotals).toEqual(fromBets);
  });
});
