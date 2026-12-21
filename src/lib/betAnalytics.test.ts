import { describe, expect, it } from "vitest";
import { analyticsInputsFromBets, bankrollHistoryFromBets, positionsFromBets } from "./betAnalytics";
import { calculateStudentStats } from "./studentAnalytics";

const bet = (id: string, status: string, stake: number, odds: number, extra: Record<string, unknown> = {}) => ({
  id, status, stake, odds_decimal: odds, potential_payout: stake * odds, payout: null,
  market_id: `m-${id}`, market_title: `Game ${id}`, selection: `Team ${id}`, bet_type: "moneyline",
  placed_at: `2026-12-2${id}T10:00:00Z`, settled_at: null, ...extra,
});

describe("portfolio charts from saved bets", () => {
  const twoOpen = [bet("1", "open", 200, 1.5), bet("2", "open", 10, 1.909)];

  it("draw with only open bets", () => {
    const history = bankrollHistoryFromBets(twoOpen, 1000);
    expect(history.length).toBe(3);
    expect(history.at(-1)).toMatchObject({ cash: 790, holdingsValue: 210, totalValue: 1000 });
    expect(positionsFromBets(twoOpen).map((p) => p.currentValue)).toEqual([200, 10]);
  });

  it("produce stats from the first bet", () => {
    const { trades, markets, portfolio } = analyticsInputsFromBets([twoOpen[0]], "u1", 800);
    const stats = calculateStudentStats(portfolio, trades, markets, 1000);
    expect(stats.tradeCount).toBe(1);
    expect(stats.marketsTraded).toBe(1);
  });

  it("add winnings back when a bet settles", () => {
    const won = bet("1", "won", 100, 2.5, { payout: 250, settled_at: "2026-12-22T10:00:00Z" });
    expect(bankrollHistoryFromBets([won], 1000).at(-1)).toMatchObject({ cash: 1150, holdingsValue: 0 });
  });

  it("show nothing before the first bet", () => {
    expect(bankrollHistoryFromBets([], 1000)).toEqual([]);
    expect(positionsFromBets([])).toEqual([]);
  });
});
