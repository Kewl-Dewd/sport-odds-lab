import { describe, expect, it } from "vitest";
import { americanFromDecimal } from "./oddsFormat";

describe("americanFromDecimal", () => {
  it("shows a 1.909 price as -110, not -999900", () => {
    expect(americanFromDecimal(1.909)).toBe("-110");
  });
  it("uses +(decimal − 1) × 100 at 2.00 and longer", () => {
    expect(americanFromDecimal(2)).toBe("+100");
    expect(americanFromDecimal(2.98)).toBe("+198");
  });
  it("uses −100 ÷ (decimal − 1) below 2.00", () => {
    expect(americanFromDecimal(1.408)).toBe("-245");
    expect(americanFromDecimal(1.505)).toBe("-198");
  });
  it("shows a dash for a price that is not decimal odds", () => {
    expect(americanFromDecimal(0.66)).toBe("—");
    expect(americanFromDecimal(null)).toBe("—");
  });
});
