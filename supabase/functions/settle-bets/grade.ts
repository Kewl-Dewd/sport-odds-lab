// Pure grading rules for a sportsbook bet, given a final score.
// No Deno or network code here, so the app's test suite can run it.

export type GradedStatus = "won" | "lost" | "push" | "void";

export interface GradeBet {
  bet_type: string;
  selection: string;
  stake: number;
  odds_decimal: number | null;
  raw?: { side?: string; point?: number | string | null; kind?: string } | null;
}

export interface FinalScore {
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
}

const cents = (n: number) => Math.round(n * 100) / 100;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Decimal odds from the stored price. Old rows held a probability (0–1). */
export function decimalOdds(stored: number | null | undefined): number {
  const o = Number(stored);
  if (!Number.isFinite(o) || o <= 0 || o === 1) return 0;
  return o < 1 ? 1 / o : o;
}

/** What a settled bet returns to the student. */
export function payoutFor(status: GradedStatus, stake: number, stored: number | null | undefined): number {
  if (status === "won") return cents(stake * (decimalOdds(stored) || 1));
  if (status === "lost") return 0;
  return cents(stake); // push or void: the stake comes back
}

function kindOf(bet: GradeBet): "moneyline" | "spread" | "total" | null {
  const k = String(bet.raw?.kind ?? bet.bet_type ?? "").toLowerCase();
  if (k === "moneyline" || k === "ml" || k === "h2h") return "moneyline";
  if (k === "spread") return "spread";
  if (k === "total" || k === "totals") return "total";
  return null;
}

function teamSide(bet: GradeBet, score: FinalScore): "home" | "away" | "draw" | null {
  const side = String(bet.raw?.side ?? "").toLowerCase();
  if (side === "home" || side === "away" || side === "draw") return side;
  const sel = norm(bet.selection.replace(/\s+ML$/i, "").replace(/\s[+-]?\d+(\.\d+)?$/, ""));
  if (!sel) return null;
  if (sel === "draw" || sel === "tie") return "draw";
  const home = norm(score.home);
  const away = norm(score.away);
  if (sel === home || home.includes(sel) || sel.includes(home)) return "home";
  if (sel === away || away.includes(sel) || sel.includes(away)) return "away";
  return null;
}

function pointOf(bet: GradeBet): number | null {
  const raw = bet.raw?.point;
  if (raw !== null && raw !== undefined && raw !== "" && Number.isFinite(Number(raw))) return Number(raw);
  const m = bet.selection.match(/([+-]?\d+(?:\.\d+)?)\s*$/);
  return m ? Number(m[1]) : null;
}

/**
 * Grade one bet against a final score. Returns null when the bet can't be
 * read (unknown type, side or line) — the caller leaves it open.
 */
export function gradeBet(bet: GradeBet, score: FinalScore): { status: GradedStatus; payout: number } | null {
  const kind = kindOf(bet);
  if (!kind) return null;
  const done = (status: GradedStatus) => ({ status, payout: payoutFor(status, bet.stake, bet.odds_decimal) });
  const { homeScore, awayScore } = score;

  if (kind === "moneyline") {
    const side = teamSide(bet, score);
    if (!side) return null;
    if (homeScore === awayScore) return done(side === "draw" ? "won" : "push");
    if (side === "draw") return done("lost");
    const winner = homeScore > awayScore ? "home" : "away";
    return done(side === winner ? "won" : "lost");
  }

  const point = pointOf(bet);
  if (point === null) return null;

  if (kind === "spread") {
    const side = teamSide(bet, score);
    if (side !== "home" && side !== "away") return null;
    // "Home -4.5": home covers when (home − away) − 4.5 > 0. Exactly on the line is a push.
    const margin = (side === "home" ? homeScore - awayScore : awayScore - homeScore) + point;
    if (Math.abs(margin) < 1e-9) return done("push");
    return done(margin > 0 ? "won" : "lost");
  }

  const rawSide = String(bet.raw?.side ?? "").toLowerCase();
  const side = rawSide === "over" || rawSide === "under"
    ? rawSide
    : /^\s*over\b/i.test(bet.selection) ? "over" : /^\s*under\b/i.test(bet.selection) ? "under" : null;
  if (!side) return null;
  const total = homeScore + awayScore;
  if (Math.abs(total - point) < 1e-9) return done("push");
  return done((side === "over") === (total > point) ? "won" : "lost");
}
