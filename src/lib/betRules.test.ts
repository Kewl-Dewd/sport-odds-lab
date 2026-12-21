import { describe, expect, it } from "vitest";
import { checkBet, type BetRuleInput } from "./betRules";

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

  it("enforces betting windows when the class has any", () => {
    const open = { name: "Week 3", starts_at: "2026-12-21T00:00:00", ends_at: "2026-12-22T00:00:00", is_active: true, max_stake_per_bet: 25 };
    const later = { name: "Week 4", starts_at: "2026-12-28T00:00:00", ends_at: "2026-12-29T00:00:00", is_active: true };
    expect(checkBet({ ...base, windows: [open] })).toBeNull();
    expect(checkBet({ ...base, windows: [later] })?.code).toBe("window");
    expect(checkBet({ ...base, windows: [later] })?.message).toContain("Week 4");
    expect(checkBet({ ...base, windows: [{ ...open, is_active: false }] })?.code).toBe("window");
    expect(checkBet({ ...base, windows: [open], stake: 30 })?.code).toBe("max_stake");
  });
});
