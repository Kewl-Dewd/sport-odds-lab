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
  /** "term" opens betting, "closed" shuts it for a break; any other kind is a contest and never blocks a bet. */
  kind?: string | null;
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
  /** Windows from Windows & contests. Only "Term betting" and "Closed" windows decide when betting is open. */
  windows: BetRuleWindow[];
  /** Both Week 1 risk lessons acknowledged. */
  gateAcknowledged: boolean;
  /** Instructors and admins in Student view may bet without acknowledging. */
  gateExempt: boolean;
  /** A student who has not joined a class yet cannot bet. */
  needsClass?: boolean;
  now?: Date;
}

export type BetBlockCode = "no_class" | "gate" | "window" | "sport" | "max_stake" | "max_bets" | "journal";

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

export const TERM_KIND = "term";
export const CLOSED_KIND = "closed";
const isTerm = (w: BetRuleWindow) => w.kind === TERM_KIND;
const isClosed = (w: BetRuleWindow) => w.kind === CLOSED_KIND;

export interface BettingStatus {
  open: boolean;
  /** Why betting is open or closed, for the instructor. */
  reason: string;
  /** When betting next opens; null when it is open now or no later window exists. */
  nextOpen: Date | null;
}

const longDate = (d: Date) =>
  d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });

/**
 * Whether students may bet right now. Betting is open inside a "Term betting"
 * window and outside every "Closed" window. Contest windows only set the dates
 * a contest is scored, so they never close betting. A class with no Term
 * betting window is open.
 */
export function bettingStatus(windows: BetRuleWindow[], now: Date = new Date()): BettingStatus {
  const allTerms = windows.filter(isTerm);
  const terms = allTerms.filter((w) => w.is_active);
  const closures = windows.filter((w) => isClosed(w) && w.is_active);
  const openAt = (t: Date) =>
    (allTerms.length === 0 || terms.some((w) => isWindowOpen(w, t))) && !closures.some((w) => isWindowOpen(w, t));

  if (openAt(now)) {
    const term = terms.find((w) => isWindowOpen(w, now));
    return {
      open: true,
      reason: term ? `"${term.name}" runs until ${longDate(new Date(term.ends_at))}.` : "This class has no Term betting window, so betting is always open.",
      nextOpen: null,
    };
  }

  // Betting can next open when a term window starts or a closed window ends.
  const candidates = [
    ...terms.map((w) => new Date(w.starts_at)),
    ...closures.map((w) => new Date(w.ends_at)),
  ].filter((t) => t > now).sort((a, b) => a.getTime() - b.getTime());
  const nextOpen = candidates.find((t) => openAt(t)) ?? null;

  const closure = closures.find((w) => isWindowOpen(w, now));
  const upcoming = terms.filter((w) => new Date(w.starts_at) > now);
  const reason = closure
    ? `"${closure.name}" is a closed window until ${longDate(new Date(closure.ends_at))}.`
    : terms.length === 0
      ? "The Term betting window is paused."
      : upcoming.length > 0 && !terms.some((w) => new Date(w.ends_at) <= now)
      ? "The Term betting window has not started yet."
      : "The Term betting window has ended.";
  return { open: false, reason, nextOpen };
}

/** The message a student sees when a window blocks a bet. */
export function windowBlockMessage(status: BettingStatus): string {
  return status.nextOpen
    ? `Betting is closed for your class right now. It opens again on ${longDate(status.nextOpen)}.`
    : "Betting is closed for your class. Ask your instructor if this is a mistake.";
}

/** Returns why the bet is blocked, or null when it may be placed. */
export function checkBet(input: BetRuleInput): BetBlock | null {
  const now = input.now ?? new Date();
  const { klass } = input;
  if (!klass) {
    return input.needsClass
      ? {
          code: "no_class",
          message: "Join your class with the join code from your instructor before you place a bet.",
          link: { to: "/join", label: "Enter join code" },
        }
      : null;
  }

  if (!input.gateAcknowledged && !input.gateExempt) {
    return {
      code: "gate",
      message: `Before your first bet, read and acknowledge the two Week 1 lessons: "${GATE_LESSON_TITLES[0]}" and "${GATE_LESSON_TITLES[1]}".`,
      link: { to: "/learn", label: "Open the lessons" },
    };
  }

  const status = bettingStatus(input.windows, now);
  if (!status.open) return { code: "window", message: windowBlockMessage(status) };

  // A contest can cap stakes while it is running; it never closes betting.
  let windowCap: number | null = null;
  const caps = input.windows
    .filter((w) => !isClosed(w) && isWindowOpen(w, now))
    .map((w) => Number(w.max_stake_per_bet))
    .filter((n) => n > 0);
  if (caps.length) windowCap = Math.min(...caps);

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
