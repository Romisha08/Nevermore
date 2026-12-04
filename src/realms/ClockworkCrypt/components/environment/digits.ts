// Digits 1 to 9 as stroked SVG paths in a 12×20 box (no font files, design §5.3.2).
// Decorative only: they never show an answer to any activity.

export const DIGIT_PATHS: Readonly<Record<number, string>> = {
  1: "M4 4 L7 1 V19 M3 19 H11",
  2: "M1 5 Q1 1 6 1 Q11 1 11 5 Q11 9 1 19 H11",
  3: "M1 2 H11 L5 9 Q11 9 11 14 Q11 19 6 19 Q1 19 1 16",
  4: "M9 19 V1 L1 13 H12",
  5: "M11 1 H2 L1 9 Q3 7 6 7 Q11 7 11 13 Q11 19 6 19 Q2 19 1 16",
  6: "M10 2 Q6 1 3 4 Q1 7 1 12 Q1 19 6 19 Q11 19 11 13 Q11 8 6 8 Q2 8 1 12",
  7: "M1 1 H11 L4 19",
  8: "M6 9 Q2 9 2 5 Q2 1 6 1 Q10 1 10 5 Q10 9 6 9 Q1 9 1 14 Q1 19 6 19 Q11 19 11 14 Q11 9 6 9",
  9: "M11 8 Q10 12 6 12 Q1 12 1 6.5 Q1 1 6 1 Q11 1 11 8 Q11 15 8 18 Q6 19 2 18",
};

export interface NumeralSpot {
  digit: number;
  x: number;
  y: number;
  /** Loop length in seconds (4 to 8 s, design §5.3.2). */
  seconds: number;
}

/**
 * Eight digits floating over the valley sides, clear of the central column (x 592–1008).
 * Every spot passes `numeralConflicts` (keepOut.ts): no numeral, over its whole rise, crosses
 * a hotspot, the bridge, a banner, a curiosity, an activity marker or the HUD bands.
 * Review fix (task 4.1): 2, 4, 5 and 9 moved off the wind-up key, banner 5, the brass bird and banner 4.
 */
export const NUMERAL_SPOTS: readonly NumeralSpot[] = [
  { digit: 3, x: 120, y: 330, seconds: 6.5 },
  { digit: 7, x: 1480, y: 320, seconds: 7.5 },
  { digit: 1, x: 270, y: 420, seconds: 5 },
  { digit: 5, x: 1420, y: 250, seconds: 6 },
  { digit: 2, x: 440, y: 200, seconds: 7 },
  { digit: 8, x: 1180, y: 250, seconds: 5.5 },
  { digit: 4, x: 200, y: 230, seconds: 8 },
  { digit: 9, x: 1560, y: 260, seconds: 4.5 },
];

/** A numeral's glyph box (12×20 at scale 1.5, centred on its spot). */
export const NUMERAL_HALF = { w: 9, h: 15 } as const;
/** How far `realm-mote-rise` carries a numeral: its default --mote-x and --mote-y (8 right, 30 up). */
export const NUMERAL_RISE = { x: 8, y: 30 } as const;

/** Everything a numeral covers over one loop, in artboard units. */
export function numeralSweep(s: NumeralSpot): {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
} {
  return {
    x0: s.x - NUMERAL_HALF.w,
    y0: s.y - NUMERAL_HALF.h - NUMERAL_RISE.y,
    x1: s.x + NUMERAL_HALF.w + NUMERAL_RISE.x,
    y1: s.y + NUMERAL_HALF.h,
  };
}
