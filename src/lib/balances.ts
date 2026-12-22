// The one calculation behind every balance in the app: Student Dashboard,
// market page cash, Portfolio, Leaderboard, Class Board, the instructor's
// Student progress table and the Book. Feed it bet rows (or the per-student
// totals the server returns) and every screen shows the same numbers.

export const OPEN_BET_STATUSES = new Set(["open", "executed"]);
export const isOpenStatus = (status: string) => OPEN_BET_STATUSES.has(status);

/** The minimum a bet row needs for money math. */
export interface BalanceBet {
  stake: number | string | null;
  status: string;
  payout?: number | string | null;
  potential_payout?: number | string | null;
  odds_decimal?: number | string | null;
}

/** Per-student totals, as the class standings query returns them. */
export interface BalanceTotals {
  startingBankroll: number;
  /** Stakes on bets that have no result yet. */
  openStake: number;
  /** Stake plus profit that open bets would return if every one won. */
  openPotentialPayout: number;
  /** Stakes on bets that have a result (won, lost, push). Void bets are not counted. */
  settledStake: number;
  /** Money returned on settled bets: stake plus profit on wins, stake on pushes. */
  settledReturned: number;
  betCount: number;
  settledCount: number;
  wins: number;
  losses?: number;
  pushes?: number;
  /** Void bets: the stake came back, and they count in no record, win rate or ROI. */
  voids?: number;
}

export interface Balance {
  startingBankroll: number;
  /** Starting bankroll − open stakes − losing stakes + profit on winning bets. */
  availableCash: number;
  /** Stakes at risk on open bets. */
  openStakes: number;
  /** What open bets return if they all win (stakes included). */
  potentialPayout: number;
  /** Profit open bets would add if they all win. */
  toWin: number;
  /** Profit or loss on settled bets only. Open stakes are not losses. */
  settledPnl: number;
  settledStake: number;
  settledReturned: number;
  betCount: number;
  settledCount: number;
  wins: number;
  losses: number;
  pushes: number;
  voids: number;
  /** Settled profit ÷ settled stakes, in percent. Null until a bet settles. */
  roiPct: number | null;
  /** Settled profit ÷ settled bets. Null until a bet settles. */
  profitPerBet: number | null;
  /** Wins ÷ (wins + losses), in percent. Null until a bet is won or lost. */
  winRatePct: number | null;
}

const cents = (n: number) => Math.round(n * 100) / 100;
const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

/** Decimal odds from a stored price. Old rows held a probability (0–1). */
export function storedDecimalOdds(odds: unknown): number | null {
  const o = Number(odds);
  if (!Number.isFinite(o) || o <= 0 || o === 1) return null;
  return o < 1 ? 1 / o : o;
}

/** What a bet returns if it wins: stake plus profit. */
export function potentialPayoutOf(bet: BalanceBet): number {
  const stake = num(bet.stake);
  if (bet.potential_payout != null) return Math.max(num(bet.potential_payout), stake);
  const decimal = storedDecimalOdds(bet.odds_decimal);
  return decimal ? stake * decimal : stake;
}

/** Money a settled bet put back in the student's bankroll. */
export function returnedOf(bet: BalanceBet): number {
  if (isOpenStatus(bet.status)) return 0;
  if (bet.payout != null) return num(bet.payout);
  if (bet.status === "won") return potentialPayoutOf(bet);
  if (bet.status === "lost") return 0;
  return num(bet.stake); // push or void: the stake comes back
}

export function computeBalance(t: BalanceTotals): Balance {
  const settledPnl = cents(t.settledReturned - t.settledStake);
  const losses = t.losses ?? 0;
  return {
    startingBankroll: t.startingBankroll,
    availableCash: cents(t.startingBankroll - t.openStake - t.settledStake + t.settledReturned),
    openStakes: cents(t.openStake),
    potentialPayout: cents(t.openPotentialPayout),
    toWin: cents(Math.max(0, t.openPotentialPayout - t.openStake)),
    settledPnl,
    settledStake: cents(t.settledStake),
    settledReturned: cents(t.settledReturned),
    betCount: t.betCount,
    settledCount: t.settledCount,
    wins: t.wins,
    losses,
    pushes: t.pushes ?? 0,
    voids: t.voids ?? 0,
    roiPct: t.settledStake > 0 ? (settledPnl / t.settledStake) * 100 : null,
    profitPerBet: t.settledCount > 0 ? settledPnl / t.settledCount : null,
    winRatePct: t.wins + losses > 0 ? (t.wins / (t.wins + losses)) * 100 : null,
  };
}

export function totalsFromBets(bets: BalanceBet[], startingBankroll: number): BalanceTotals {
  const t: BalanceTotals = {
    startingBankroll,
    openStake: 0,
    openPotentialPayout: 0,
    settledStake: 0,
    settledReturned: 0,
    betCount: bets.length,
    settledCount: 0,
    wins: 0,
    losses: 0,
    pushes: 0,
    voids: 0,
  };
  for (const b of bets) {
    const stake = num(b.stake);
    if (isOpenStatus(b.status)) {
      t.openStake += stake;
      t.openPotentialPayout += potentialPayoutOf(b);
    } else if (b.status === "void") {
      // Voided: the stake is back in cash and the bet counts in no record.
      t.voids = (t.voids ?? 0) + 1;
    } else {
      t.settledStake += stake;
      t.settledReturned += returnedOf(b);
      t.settledCount += 1;
      if (b.status === "won") t.wins += 1;
      if (b.status === "lost") t.losses = (t.losses ?? 0) + 1;
      if (b.status === "push") t.pushes = (t.pushes ?? 0) + 1;
    }
  }
  return t;
}

export function balanceFromBets(bets: BalanceBet[], startingBankroll: number): Balance {
  return computeBalance(totalsFromBets(bets, startingBankroll));
}
