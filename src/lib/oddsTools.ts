// Pure helpers for the Tools page calculators.

export function americanToDecimal(a: number): number {
  if (!isFinite(a) || (a > -100 && a < 100)) return NaN;
  return a > 0 ? 1 + a / 100 : 1 + 100 / Math.abs(a);
}

export function decimalToAmerican(d: number): number {
  if (!(d > 1)) return NaN;
  return d >= 2 ? (d - 1) * 100 : -100 / (d - 1);
}

export function fractionalToDecimal(num: number, den: number): number {
  if (!(num > 0) || !(den > 0)) return NaN;
  return 1 + num / den;
}

/** Decimal odds -> the nearest simple fraction with a denominator up to 100, e.g. 1.6667 -> "2/3". */
export function decimalToFractional(d: number): string {
  if (!(d > 1)) return "—";
  const target = d - 1;
  let best = { n: 1, d: 1, err: Infinity };
  for (let den = 1; den <= 100; den++) {
    const num = Math.round(target * den);
    if (num < 1) continue;
    const err = Math.abs(num / den - target);
    // Strictly better only, so the smallest denominator wins a tie (3/2, not 6/4).
    if (err < best.err - 1e-9) best = { n: num, d: den, err };
  }
  return `${best.n}/${best.d}`;
}

/** Two-way market: returns fair (no-vig) probabilities and the overround. */
export function noVigTwoWay(decA: number, decB: number) {
  const ia = 1 / decA;
  const ib = 1 / decB;
  const total = ia + ib;
  return { impliedA: ia, impliedB: ib, fairA: ia / total, fairB: ib / total, overround: total - 1 };
}

/**
 * Parlay: each leg has posted decimal odds and an overround (vig) for its market.
 * House edge of a single leg = 1 - 1/(1+overround). The parlay's fair probability is
 * the product of each leg's fair probability, so its edge compounds.
 */
export function parlayEdge(legs: { decimal: number; overround: number }[]) {
  const legEdges = legs.map((l) => 1 - 1 / (1 + l.overround));
  const parlayDecimal = legs.reduce((p, l) => p * l.decimal, 1);
  const fairProb = legs.reduce((p, l) => p * (1 / l.decimal / (1 + l.overround)), 1);
  const parlayEdge = 1 - fairProb * parlayDecimal;
  return { legEdges, parlayDecimal, fairProb, parlayEdge };
}

/** Implied chances (in percent) of two American prices, their total and the vig, e.g. -150 / +130 -> 60.0 + 43.5 = 103.5, vig 3.5. */
export function twoWayVig(americanA: number, americanB: number) {
  const implied = (a: number) => 100 / americanToDecimal(a);
  const impliedA = implied(americanA);
  const impliedB = implied(americanB);
  const total = impliedA + impliedB;
  return { impliedA, impliedB, total, vig: total - 100 };
}
