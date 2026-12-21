// The class rules a bet must pass before it is accepted, in one place so the
// market page, the bet slip and the Class Board all block the same way.

export interface BetRuleClass {
  require_journal: boolean;
  max_stake_per_bet: number | null;
  max_bets_per_day: number | null;
  allowed_sports: string[] | null;
}

export interface BetRuleBet {
  id: string;
  placed_at: string;
  bet_type?: string | null;
}

export interface BetRuleWindow {
  name: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  max_stake_per_bet?: number | null;
}

export interface BetRuleInput {
  klass: BetRuleClass | null;
  stake: number;
  /** Sport of the game being bet (slug or name). Unknown sports are not blocked. */
  sport?: string | null;
  /** The student's earlier bets in this class. */
  myBets: BetRuleBet[];
  /** Ids of bets that have a written rationale. */
  journaledBetIds: Set<string>;
  /** Betting windows from Windows & contests. None set = always open. */
  windows: BetRuleWindow[];
  /** Both Week 1 risk lessons acknowledged. */
  gateAcknowledged: boolean;
  /** Instructors and admins in Student view may bet without acknowledging. */
  gateExempt: boolean;
  now?: Date;
}

export type BetBlockCode = "gate" | "window" | "sport" | "max_stake" | "max_bets" | "journal";

export interface BetBlock {
  code: BetBlockCode;
  message: string;
  link?: { to: string; label: string };
}

export const GATE_LESSON_TITLES = [
  "The real-world risks behind the simulation",
  "Warning signs and how to help someone",
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const dollars = (n: number) => `$${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function isWindowOpen(w: BetRuleWindow, now: Date): boolean {
  return w.is_active && new Date(w.starts_at) <= now && now < new Date(w.ends_at);
}

export function sportAllowed(sport: string | null | undefined, allowed: string[] | null): boolean {
  const list = (allowed ?? []).map(norm).filter(Boolean);
  if (list.length === 0 || !sport) return true;
  const s = norm(sport);
  if (!s) return true;
  return list.some((a) => a === s || s.includes(a) || a.includes(s));
}

/** Returns why the bet is blocked, or null when it may be placed. */
export function checkBet(input: BetRuleInput): BetBlock | null {
  const now = input.now ?? new Date();
  const { klass } = input;
  if (!klass) return null;

  if (!input.gateAcknowledged && !input.gateExempt) {
    return {
      code: "gate",
      message: `Before your first bet, read and acknowledge the two Week 1 lessons: "${GATE_LESSON_TITLES[0]}" and "${GATE_LESSON_TITLES[1]}".`,
      link: { to: "/learn", label: "Open the lessons" },
    };
  }

  let windowCap: number | null = null;
  if (input.windows.length > 0) {
    const open = input.windows.filter((w) => isWindowOpen(w, now));
    if (open.length === 0) {
      const next = input.windows
        .filter((w) => w.is_active && new Date(w.starts_at) > now)
        .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())[0];
      return {
        code: "window",
        message: next
          ? `Betting is closed. The next window, "${next.name}", opens ${new Date(next.starts_at).toLocaleString()}.`
          : "Betting is closed. Your instructor has no betting window open right now.",
      };
    }
    const caps = open.map((w) => Number(w.max_stake_per_bet)).filter((n) => n > 0);
    if (caps.length) windowCap = Math.min(...caps);
  }

  if (!sportAllowed(input.sport, klass.allowed_sports)) {
    return {
      code: "sport",
      message: `Your class can only bet on: ${(klass.allowed_sports ?? []).join(", ")}. This game is ${input.sport}.`,
    };
  }

  const classCap = Number(klass.max_stake_per_bet) > 0 ? Number(klass.max_stake_per_bet) : null;
  const cap = classCap !== null && windowCap !== null ? Math.min(classCap, windowCap) : classCap ?? windowCap;
  if (cap !== null && input.stake > cap) {
    return {
      code: "max_stake",
      message: `Your class limits each bet to ${dollars(cap)}. Lower your stake from ${dollars(input.stake)}.`,
    };
  }

  const bets = input.myBets.filter((b) => b.bet_type !== "cashout");
  const maxPerDay = Number(klass.max_bets_per_day);
  if (maxPerDay > 0) {
    const today = bets.filter((b) => sameDay(new Date(b.placed_at), now)).length;
    if (today >= maxPerDay) {
      return {
        code: "max_bets",
        message: `Your class allows ${maxPerDay} bet${maxPerDay === 1 ? "" : "s"} a day and you have placed ${today} today. Try again tomorrow.`,
      };
    }
  }

  if (klass.require_journal && bets.length > 0) {
    const previous = [...bets].sort(
      (a, b) => new Date(b.placed_at).getTime() - new Date(a.placed_at).getTime(),
    )[0];
    if (!input.journaledBetIds.has(previous.id)) {
      return {
        code: "journal",
        message: "Write the rationale for your previous bet in the journal before placing another.",
        link: { to: "/journal", label: "Open the journal" },
      };
    }
  }

  return null;
}
