import { describe, expect, it } from "vitest";
import { gradeBet, payoutFor } from "../../supabase/functions/settle-bets/grade";

const score = { home: "Dallas Stars", away: "Calgary Flames", homeScore: 4, awayScore: 2 };
const bet = (bet_type: string, selection: string, odds = 1.909, raw: Record<string, unknown> | null = null) => ({
  bet_type, selection, stake: 10, odds_decimal: odds, raw,
});

describe("settlement grading", () => {
  it("moneyline: the winning team's backers are paid stake × decimal odds", () => {
    expect(gradeBet(bet("moneyline", "Dallas Stars ML", 1.5), score)).toEqual({ status: "won", payout: 15 });
    expect(gradeBet(bet("moneyline", "Calgary Flames", 2.9), score)).toEqual({ status: "lost", payout: 0 });
  });

  it("spread: exactly on the line is a push and returns the stake", () => {
    expect(gradeBet(bet("spread", "Dallas Stars -2", 1.9, { side: "home", point: -2 }), score))
      .toEqual({ status: "push", payout: 10 });
    expect(gradeBet(bet("spread", "Dallas Stars -1.5", 2.1, { side: "home", point: -1.5 }), score)?.status).toBe("won");
    expect(gradeBet(bet("spread", "Calgary Flames +1.5", 1.75, { side: "away", point: 1.5 }), score)?.status).toBe("lost");
  });

  it("totals: over and under, with a push when the total lands on the line", () => {
    expect(gradeBet(bet("total", "Under 5.5"), score)?.status).toBe("lost");
    expect(gradeBet(bet("total", "Over 5.5"), score)).toEqual({ status: "won", payout: 19.09 });
    expect(gradeBet(bet("total", "Over 6"), score)).toEqual({ status: "push", payout: 10 });
  });

  it("leaves a bet it cannot read open instead of guessing", () => {
    expect(gradeBet(bet("moneyline", "Boston Red Sox"), score)).toBeNull();
    expect(gradeBet(bet("win", "Runner 4"), score)).toBeNull();
  });

  it("a void returns the stake", () => {
    expect(payoutFor("void", 200, 1.505)).toBe(200);
  });
});
