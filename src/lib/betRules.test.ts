import { describe, expect, it } from "vitest";
import { bettingStatus, checkBet, type BetRuleInput } from "./betRules";

const now = new Date("2026-12-21T18:00:00");
const klass = { require_journal: false, max_stake_per_bet: null, max_bets_per_day: null, allowed_sports: null };
const base: BetRuleInput = {
  klass, stake: 10, sport: "ice-hockey", myBets: [], journaledBetIds: new Set(), windows: [],
  gateAcknowledged: true, gateExempt: false, now,
};
const bet = (id: string, placed_at: string) => ({ id, placed_at, bet_type: "moneyline" });

describe("class bet rules", () => {
  it("allows a bet when no rule is set", () => {
    expect(checkBet(base)).toBeNull();
  });

  it("blocks a first bet until both risk lessons are acknowledged, except for instructors", () => {
    expect(checkBet({ ...base, gateAcknowledged: false })?.code).toBe("gate");
    expect(checkBet({ ...base, gateAcknowledged: false })?.link?.to).toBe("/learn");
    expect(checkBet({ ...base, gateAcknowledged: false, gateExempt: true })).toBeNull();
  });

  it("blocks the next bet until the previous bet has a rationale", () => {
    const k = { ...klass, require_journal: true };
    const myBets = [bet("old", "2026-12-01T10:00:00"), bet("latest", "2026-12-20T10:00:00")];
    const blocked = checkBet({ ...base, klass: k, myBets, journaledBetIds: new Set(["old"]) });
    expect(blocked?.code).toBe("journal");
    expect(blocked?.link?.to).toBe("/journal");
    expect(checkBet({ ...base, klass: k, myBets, journaledBetIds: new Set(["latest"]) })).toBeNull();
    expect(checkBet({ ...base, klass: k, myBets: [] })).toBeNull();
  });

  it("enforces max stake per bet", () => {
    const k = { ...klass, max_stake_per_bet: 50 };
    expect(checkBet({ ...base, klass: k, stake: 50 })).toBeNull();
    expect(checkBet({ ...base, klass: k, stake: 50.01 })?.code).toBe("max_stake");
  });

  it("enforces max bets per day, counting today only", () => {
    const k = { ...klass, max_bets_per_day: 2 };
    const yesterday = bet("a", "2026-12-20T12:00:00");
    const today1 = bet("b", "2026-12-21T09:00:00");
    const today2 = bet("c", "2026-12-21T10:00:00");
    expect(checkBet({ ...base, klass: k, myBets: [yesterday, today1] })).toBeNull();
    expect(checkBet({ ...base, klass: k, myBets: [yesterday, today1, today2] })?.code).toBe("max_bets");
  });

  it("enforces allowed sports", () => {
    const k = { ...klass, allowed_sports: ["basketball", "hockey"] };
    expect(checkBet({ ...base, klass: k, sport: "ice-hockey" })).toBeNull();
    expect(checkBet({ ...base, klass: k, sport: "Baseball" })?.code).toBe("sport");
  });

  const term = { name: "Term betting", kind: "term", starts_at: "2026-09-08T00:00:00", ends_at: "2027-01-05T00:00:00", is_active: true };
  const contest = { name: "Week 3 contest", kind: "weekend", starts_at: "2026-10-01T00:00:00", ends_at: "2026-10-04T00:00:00", is_active: true, max_stake_per_bet: 25 };

  it("a contest window never closes betting outside its dates", () => {
    // 21 Dec is weeks after the contest ended.
    expect(checkBet({ ...base, windows: [contest] })).toBeNull();
    expect(checkBet({ ...base, windows: [term, contest] })).toBeNull();
    expect(checkBet({ ...base, windows: [{ ...contest, starts_at: "2027-02-01T00:00:00", ends_at: "2027-02-03T00:00:00" }] })).toBeNull();
  });

  it("a contest's stake cap applies only while the contest runs", () => {
    expect(checkBet({ ...base, windows: [term, contest], stake: 30 })).toBeNull();
    expect(checkBet({ ...base, windows: [term, contest], stake: 30, now: new Date("2026-10-02T12:00:00") })?.code).toBe("max_stake");
  });

  it("students can bet any day inside the Term betting window, within the class limits", () => {
    expect(checkBet({ ...base, windows: [term] })).toBeNull();
    expect(checkBet({ ...base, windows: [term], now: new Date("2026-11-11T03:00:00") })).toBeNull();
    const k = { ...klass, max_stake_per_bet: 50 };
    expect(checkBet({ ...base, klass: k, windows: [term], stake: 60 })?.code).toBe("max_stake");
  });

  it("blocks bets before and after the Term betting window with the student message", () => {
    const before = checkBet({ ...base, windows: [term], now: new Date("2026-09-01T12:00:00") });
    expect(before?.code).toBe("window");
    expect(before?.message).toMatch(/^Betting is closed for your class right now\. It opens again on .*Sep.*8.*2026\.$/);
    const after = checkBet({ ...base, windows: [term], now: new Date("2027-01-06T12:00:00") });
    expect(after?.message).toBe("Betting is closed for your class. Ask your instructor if this is a mistake.");
    // Pausing the Term betting window closes betting.
    expect(checkBet({ ...base, windows: [{ ...term, is_active: false }, contest] })?.code).toBe("window");
  });

  it("a Closed window stops betting and names the day it opens again", () => {
    const readingWeek = { name: "Reading week", kind: "closed", starts_at: "2026-12-19T00:00:00", ends_at: "2026-12-27T00:00:00", is_active: true };
    const blocked = checkBet({ ...base, windows: [term, readingWeek] });
    expect(blocked?.code).toBe("window");
    expect(blocked?.message).toMatch(/It opens again on .*Dec.*27.*2026\.$/);
    const status = bettingStatus([term, readingWeek], now);
    expect(status.open).toBe(false);
    expect(status.reason).toContain("Reading week");
    expect(bettingStatus([term, readingWeek], new Date("2026-12-28T09:00:00")).open).toBe(true);
    // A closed window that runs past the end of term leaves no later opening.
    const toEnd = { ...readingWeek, ends_at: "2027-02-01T00:00:00" };
    expect(bettingStatus([term, toEnd], now).nextOpen).toBeNull();
  });

  it("a student who has not joined a class cannot bet", () => {
    const blocked = checkBet({ ...base, klass: null, needsClass: true });
    expect(blocked?.code).toBe("no_class");
    expect(blocked?.link?.to).toBe("/join");
    expect(checkBet({ ...base, klass: null })).toBeNull();
  });
});
