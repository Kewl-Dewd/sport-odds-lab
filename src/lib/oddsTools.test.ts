import { describe, it, expect } from "vitest";
import { americanToDecimal, decimalToAmerican, noVigTwoWay, parlayEdge,
  twoWayVig, decimalToFractional } from "./oddsTools";

describe("oddsTools", () => {
  it("converts American to decimal", () => {
    expect(americanToDecimal(150)).toBeCloseTo(2.5);
    expect(americanToDecimal(-110)).toBeCloseTo(1.9091, 3);
  });
  it("converts decimal to American and fractional", () => {
    expect(decimalToAmerican(2.5)).toBeCloseTo(150);
    expect(decimalToAmerican(1.5)).toBeCloseTo(-200);
    expect(decimalToFractional(2.5)).toBe("3/2");
  });
  it("gives simplified fractional odds", () => {
    expect(decimalToFractional(americanToDecimal(-150))).toBe("2/3");
    expect(decimalToFractional(americanToDecimal(250))).toBe("5/2");
    expect(decimalToFractional(americanToDecimal(-110))).toBe("10/11");
    expect(decimalToFractional(2)).toBe("1/1");
  });
  it("removes vig from -110/-110", () => {
    const r = noVigTwoWay(americanToDecimal(-110), americanToDecimal(-110));
    expect(r.fairA).toBeCloseTo(0.5);
    expect(r.overround).toBeCloseTo(0.0476, 3);
  });
  it("parlay edge compounds across legs", () => {
    const leg = { decimal: americanToDecimal(-110), overround: 0.0476 };
    const r = parlayEdge([leg, leg, leg]);
    expect(r.legEdges[0]).toBeCloseTo(0.0455, 3);
    expect(r.parlayEdge).toBeCloseTo(1 - (1 / 1.0476) ** 3, 4);
    expect(r.parlayEdge).toBeGreaterThan(r.legEdges[0] * 2.5);
  });

  it("works out implied chances and vig for a two-way price", () => {
    const v = twoWayVig(-150, 130);
    expect(v.impliedA.toFixed(1)).toBe("60.0");
    expect(v.impliedB.toFixed(1)).toBe("43.5");
    expect(v.total.toFixed(1)).toBe("103.5");
    expect(v.vig.toFixed(1)).toBe("3.5");
  });
});
