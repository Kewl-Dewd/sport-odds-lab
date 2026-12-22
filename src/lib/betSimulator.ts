// Bet simulator for the Tools page: repeats the same bet many times with
// random results to show how far luck can move a bankroll. Simulated only.
import { americanToDecimal } from "@/lib/oddsTools";

export interface SimulatorInput {
  /** Chance each bet wins, 0–100. */
  winRatePct: number;
  /** American odds, e.g. -110 or +150. */
  americanOdds: number;
  /** Dollars per bet, or percent of the current bankroll when stakeMode is "percent". */
  stake: number;
  stakeMode: "dollars" | "percent";
  bets: number;
  startingBankroll: number;
  /** How many times the whole series is run. */
  runs?: number;
}

export interface SimulatorResult {
  runs: number;
  /** The bankroll every run started with. */
  startingBankroll: number;
  average: number;
  lowest: number;
  highest: number;
  /** Runs that finished above the starting bankroll. */
  ahead: number;
  /** Runs where the bankroll fell below one stake. */
  broke: number;
}

/** One run: returns the final bankroll and whether it went broke along the way. */
export function simulateRun(input: SimulatorInput, random: () => number = Math.random) {
  const profitPerDollar = americanToDecimal(input.americanOdds) - 1;
  const p = input.winRatePct / 100;
  let bankroll = input.startingBankroll;
  let broke = false;
  for (let i = 0; i < input.bets; i++) {
    const stake = input.stakeMode === "percent" ? bankroll * (input.stake / 100) : input.stake;
    // Broke: the bankroll can no longer cover one stake (under one cent for percent stakes).
    if (bankroll < stake || stake < 0.01) { broke = true; break; }
    bankroll += random() < p ? stake * profitPerDollar : -stake;
  }
  const lastStake = input.stakeMode === "percent" ? bankroll * (input.stake / 100) : input.stake;
  if (bankroll < lastStake || bankroll < 0.01) broke = true;
  return { final: Math.max(0, bankroll), broke };
}

export function simulateBets(input: SimulatorInput, random: () => number = Math.random): SimulatorResult | null {
  const runs = input.runs ?? 100;
  const valid =
    input.winRatePct >= 0 && input.winRatePct <= 100 &&
    Number.isFinite(americanToDecimal(input.americanOdds)) &&
    input.stake > 0 && input.bets >= 1 && input.startingBankroll > 0 &&
    (input.stakeMode === "dollars" || input.stake <= 100);
  if (!valid) return null;
  const finals: number[] = [];
  let broke = 0;
  for (let i = 0; i < runs; i++) {
    const run = simulateRun(input, random);
    finals.push(run.final);
    if (run.broke) broke++;
  }
  return {
    runs,
    startingBankroll: input.startingBankroll,
    average: finals.reduce((t, n) => t + n, 0) / runs,
    lowest: Math.min(...finals),
    highest: Math.max(...finals),
    ahead: finals.filter((n) => n > input.startingBankroll).length,
    broke,
  };
}
