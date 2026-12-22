import { describe, expect, it } from "vitest";
import { termWindowDates } from "./termWindow";
import { bettingStatus } from "./betRules";

const local = (iso: string) => new Date(iso).toISOString();

describe("Term betting window", () => {
  it("runs from the class start date to the end of its end date", () => {
    const w = termWindowDates("2027-01-05", "2027-04-16");
    expect(w.starts_at).toBe(local("2027-01-05T00:00:00"));
    expect(w.ends_at).toBe(local("2027-04-17T00:00:00"));
  });

  it("runs 15 weeks from the start date when no end is set", () => {
    const w = termWindowDates("2026-09-10", null);
    expect(w.starts_at).toBe(local("2026-09-10T00:00:00"));
    expect(w.ends_at).toBe(local("2026-12-24T00:00:00"));
  });

  it("keeps betting open on the last day of term and closes it the next day", () => {
    const term = { name: "Term betting", kind: "term", is_active: true, ...termWindowDates("2027-01-05", "2027-04-16") };
    expect(bettingStatus([term], new Date("2027-04-16T22:00:00")).open).toBe(true);
    expect(bettingStatus([term], new Date("2027-04-17T08:00:00")).open).toBe(false);
  });
});
