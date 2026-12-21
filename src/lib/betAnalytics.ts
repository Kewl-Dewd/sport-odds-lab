// Turns saved bet records into the inputs the Portfolio charts and stats
// read, so they work from the first bet and survive a page reload (the
// in-memory trade list does not).
import type { Holding, Market, Trade, UserPortfolio } from "@/lib/tradingEngine";
import type { PortfolioSnapshot, PositionAnalysis } from "@/lib/marketAnalytics";
import { isOpenStatus, returnedOf, storedDecimalOdds, type BalanceBet } from "@/lib/balances";

export interface AnalyticsBet extends BalanceBet {
  id: string;
  market_id: string;
  market_title: string;
  selection: string;
  bet_type?: string | null;
  placed_at: string;
  settled_at?: string | null;
}

const cents = (n: number) => Math.round(n * 100) / 100;
const outcomeId = (b: AnalyticsBet) => `${b.market_id}::${b.selection}`;
const priceOf = (b: AnalyticsBet) => {
  const d = storedDecimalOdds(b.odds_decimal);
  return d ? 1 / d : 0.5;
};
/** Real wagers only: cash-out rows are money coming back, not bets. */
export const wagersOnly = <T extends AnalyticsBet>(bets: T[]) =>
  bets.filter((b) => b.bet_type !== "cashout" && Number(b.stake) > 0);

/** Bankroll over time: cash drops when a bet is placed and comes back when it settles. */
export function bankrollHistoryFromBets(bets: AnalyticsBet[], startingBankroll: number): PortfolioSnapshot[] {
  const wagers = wagersOnly(bets);
  if (wagers.length === 0) return [];
  const events: { time: number; cash: number; atRisk: number }[] = [];
  for (const b of wagers) {
    const stake = Number(b.stake);
    const placed = new Date(b.placed_at).getTime();
    events.push({ time: placed, cash: -stake, atRisk: stake });
    if (!isOpenStatus(b.status)) {
      const settled = b.settled_at ? new Date(b.settled_at).getTime() : placed;
      events.push({ time: Math.max(settled, placed + 1), cash: returnedOf(b), atRisk: -stake });
    }
  }
  events.sort((a, b) => a.time - b.time);
  let cash = startingBankroll;
  let atRisk = 0;
  const first = events[0].time - 1000;
  const out: PortfolioSnapshot[] = [{
    timestamp: new Date(first).toISOString(), time: first,
    totalValue: startingBankroll, cash: startingBankroll, holdingsValue: 0,
  }];
  for (const e of events) {
    cash += e.cash;
    atRisk += e.atRisk;
    out.push({
      timestamp: new Date(e.time).toISOString(), time: e.time,
      totalValue: cents(cash + atRisk), cash: cents(cash), holdingsValue: cents(Math.max(atRisk, 0)),
    });
  }
  return out;
}

/** Open bets as positions, valued at the stake that is at risk. */
export function positionsFromBets(bets: AnalyticsBet[]): PositionAnalysis[] {
  return wagersOnly(bets)
    .filter((b) => isOpenStatus(b.status))
    .map((b) => {
      const stake = Number(b.stake);
      return {
        outcomeId: b.id,
        marketTitle: b.market_title,
        outcomeName: b.selection,
        shares: cents(stake / priceOf(b)),
        costBasis: stake,
        currentValue: stake,
        pnl: 0,
        pnlPct: 0,
      };
    });
}

/**
 * The trade list, market list and portfolio the analytics functions expect,
 * rebuilt from bet records. Pushes and voids are left out: the stake came back.
 */
export function analyticsInputsFromBets(bets: AnalyticsBet[], userId: string, cash: number) {
  const wagers = wagersOnly(bets).filter((b) => b.status !== "push" && b.status !== "void");
  const trades: Trade[] = wagers.map((b) => {
    const price = priceOf(b);
    const stake = Number(b.stake);
    return {
      id: b.id, userId, marketId: b.market_id, outcomeId: outcomeId(b),
      outcomeName: b.selection, marketTitle: b.market_title, type: "BUY",
      quantity: stake / price, pricePerShare: price, totalCost: stake,
      priceBeforeTrade: price, priceAfterTrade: price,
      engineType: "fixed-odds", timestamp: b.placed_at,
    } as Trade;
  });

  const byMarket = new Map<string, AnalyticsBet[]>();
  for (const b of wagers) byMarket.set(b.market_id, [...(byMarket.get(b.market_id) ?? []), b]);
  const markets = [...byMarket.entries()].map(([id, list]) => {
    const settled = list.every((b) => !isOpenStatus(b.status));
    const winner = list.find((b) => b.status === "won");
    const outcomes = [...new Map(list.map((b) => [outcomeId(b), b])).values()].map((b) => ({
      id: outcomeId(b), name: b.selection, price: priceOf(b),
    }));
    return {
      id, title: list[0].market_title, status: settled ? "settled" : "open", outcomes,
      resolvedOutcomeId: settled ? (winner ? outcomeId(winner) : `${id}::other`) : null,
    } as unknown as Market;
  });

  const holdings: Holding[] = wagers
    .filter((b) => isOpenStatus(b.status))
    .map((b) => ({
      marketId: b.market_id, marketTitle: b.market_title, outcomeId: outcomeId(b),
      outcomeName: b.selection, shares: Number(b.stake) / priceOf(b), avgCostPerShare: priceOf(b),
    }));
  const portfolio: UserPortfolio = { userId, displayName: "", cash, holdings };
  return { trades, markets, portfolio };
}
