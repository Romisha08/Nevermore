// The living brushes of "The Living Brushes" (Spec 04 PA1, design §5.5.1): who they are, how
// they move, and their shapes. Pure data and geometry, so the safety limits (size, edge band,
// no approach, speed, turn time) are tested without a browser. Coordinates are units of the
// 1600×900 artboard; times are seconds from the start of the cinematic.

import { FULL_S } from "./entranceTimeline";

export type BrushShape = "round" | "flat" | "fan";

/** The colours a brush tip may be loaded with (names from ATELIER_INK). */
export type TipInk = "rose" | "amber" | "cream" | "copper";

export interface BrushKey {
  t: number;
  x: number;
  y: number;
  /** Degrees; 0 points the bristles down. */
  r: number;
  /** Opacity, 0 to at most 0.9 so the brushes stay only partly seen. */
  o: number;
}

export interface BrushSpec {
  id: string;
  shape: BrushShape;
  /** Full length, handle end to bristle tips, in artboard units. */
  length: number;
  tip: TipInk;
  /** Kept in lite detail (3 of the 5). */
  lite: boolean;
  /** Seed for the crooked handle and the bristle strands. */
  seed: number;
  keys: readonly BrushKey[];
}

/** The central safe area (design §5.5.1). Brush centres stay outside it. */
export const CENTRAL_AREA = { x0: 500, x1: 1100, y0: 150, y1: 750 } as const;
/** At most 30% of the screen height (270 of 900 units). */
export const MAX_BRUSH_LENGTH = 270;
/** A scurry is at most this fast while a brush can be seen. */
export const MAX_SPEED = 500;
/** A turn of 90 degrees or more takes at least this long, so nothing snaps. */
export const MIN_TURN_S = 0.12;
/** A brush fades into the dark over at least this long. */
export const MIN_VANISH_S = 0.3;
export const MAX_OPACITY = 0.9;

const k = (
  t: number,
  x: number,
  y: number,
  r: number,
  o: number,
): BrushKey => ({ t, x, y, r, o });

/**
 * The cast. A twitches first at the lower-left edge, then scurries, turns and flicks paint. B
 * slips into the dark at the top right, returns at the right edge, flings paint and peeks back
 * before it leaves. C and D bump at the bottom edge, shiver and scatter. E, the last, drags
 * paint along the top and gives a pleased shiver beside the doorway before slipping away.
 */
export const BRUSHES: readonly BrushSpec[] = [
  {
    id: "a",
    shape: "round",
    length: 230,
    tip: "rose",
    lite: true,
    seed: 11,
    keys: [
      k(0, 130, 880, 30, 0),
      k(0.3, 130, 860, 30, 0.85),
      k(0.9, 135, 858, 34, 0.85),
      k(1.35, 330, 800, 18, 0.9),
      k(1.7, 330, 800, 18, 0.9),
      k(1.85, 330, 800, -80, 0.9),
      k(2.35, 190, 610, -80, 0.9),
      k(2.55, 190, 610, -80, 0.9),
      k(2.62, 205, 588, -55, 0.9),
      k(2.75, 190, 610, -80, 0.9),
      k(3.2, 190, 610, -80, 0.9),
      k(3.6, 70, 560, -95, 0),
    ],
  },
  {
    id: "b",
    shape: "flat",
    length: 200,
    tip: "amber",
    lite: true,
    seed: 23,
    keys: [
      k(0, 1720, 70, -120, 0),
      k(0.6, 1720, 70, -120, 0),
      k(1.4, 1330, 90, -100, 0.85),
      k(1.7, 1330, 90, -100, 0.85),
      k(1.85, 1340, 100, -150, 0.85),
      k(2.2, 1420, 160, -150, 0),
      k(2.3, 1520, 430, -60, 0),
      k(2.6, 1500, 430, -60, 0.85),
      k(2.85, 1500, 430, -60, 0.85),
      k(2.92, 1480, 420, -35, 0.85),
      k(3.02, 1500, 430, -60, 0.85),
      k(3.5, 1500, 430, -60, 0.85),
      k(3.75, 1580, 470, 60, 0.85),
      k(4.0, 1580, 470, 60, 0.85),
      k(4.4, 1760, 500, 70, 0),
    ],
  },
  {
    id: "c",
    shape: "fan",
    length: 180,
    tip: "cream",
    lite: false,
    seed: 37,
    keys: [
      k(0, 820, 1000, 10, 0),
      k(1.2, 820, 1000, 10, 0),
      k(1.6, 790, 830, 0, 0.85),
      k(2.0, 790, 830, 0, 0.85),
      k(2.3, 650, 820, 70, 0.85),
      k(2.36, 650, 820, 62, 0.85),
      k(2.42, 650, 820, 76, 0.85),
      k(2.5, 650, 820, 68, 0.85),
      k(3.0, 430, 860, 30, 0.85),
      k(3.3, 430, 860, 30, 0.85),
      k(3.36, 440, 845, 45, 0.85),
      k(3.45, 430, 860, 30, 0.85),
      k(3.9, 330, 900, 20, 0),
    ],
  },
  {
    id: "d",
    shape: "round",
    length: 170,
    tip: "copper",
    lite: false,
    seed: 41,
    keys: [
      k(0, 1240, 1000, -10, 0),
      k(1.15, 1240, 1000, -10, 0),
      k(1.75, 1020, 830, -25, 0.85),
      k(2.0, 1020, 830, -25, 0.85),
      k(2.32, 870, 825, -80, 0.85),
      k(2.38, 870, 825, -72, 0.85),
      k(2.44, 870, 825, -86, 0.85),
      k(2.5, 870, 825, -78, 0.85),
      k(3.2, 1200, 860, -30, 0.85),
      k(3.42, 1190, 845, -15, 0.85),
      k(3.52, 1200, 860, -30, 0.85),
      k(4.0, 1320, 900, -20, 0),
    ],
  },
  {
    id: "e",
    shape: "round",
    length: 250,
    tip: "rose",
    lite: true,
    seed: 53,
    keys: [
      k(0, -150, 100, -100, 0),
      k(1.6, -150, 100, -100, 0),
      k(2.25, 150, 100, -95, 0.85),
      k(2.5, 150, 100, -95, 0.85),
      k(3.1, 420, 95, -90, 0.85),
      k(3.9, 800, 100, -85, 0.85),
      k(4.3, 980, 115, -80, 0.85),
      k(4.38, 980, 115, -72, 0.85),
      k(4.46, 980, 115, -88, 0.85),
      k(4.54, 980, 115, -73, 0.85),
      k(4.62, 980, 115, -87, 0.85),
      k(4.7, 980, 115, -80, 0.85),
      k(4.75, 980, 115, -80, 0.85),
      k(5.15, 1150, 70, -100, 0),
    ],
  },
];

/** The brushes drawn at a detail level: all five, or the three marked for lite. */
export function brushesFor(lite: boolean): readonly BrushSpec[] {
  return lite ? BRUSHES.filter((b) => b.lite) : BRUSHES;
}

/** True when a point is inside the central safe area. */
export function inCentralArea(x: number, y: number): boolean {
  return (
    x > CENTRAL_AREA.x0 &&
    x < CENTRAL_AREA.x1 &&
    y > CENTRAL_AREA.y0 &&
    y < CENTRAL_AREA.y1
  );
}

/**
 * A brush's keys as Framer Motion keyframes over the whole cinematic: times from 0 to 1, a held
 * last key to the end, and one shared ease per segment, so x and y travel on the straight line
 * between keys (the edge-band test samples those lines).
 */
export function brushKeyframes(spec: BrushSpec) {
  const keys = [...spec.keys];
  const last = keys[keys.length - 1];
  if (last.t < FULL_S) keys.push({ ...last, t: FULL_S });
  return {
    times: keys.map((key) => key.t / FULL_S),
    x: keys.map((key) => key.x),
    y: keys.map((key) => key.y),
    rotate: keys.map((key) => key.r),
    opacity: keys.map((key) => key.o),
  };
}

// ─── Geometry ────────────────────────────────────────────────────────────────

/** Seeded PRNG (mulberry32), so every brush is drawn the same way each time. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (n: number) => Math.round(n * 10) / 10;

export interface BrushGeometry {
  /** The crooked handle, as an open path to stroke. */
  handle: string;
  /** A thin copper rim along one side of the handle. */
  rim: string;
  handleWidth: number;
  ferrule: string;
  /** Two independent bristle groups (alternate strands), each twitching on its own; drawn from the pivot. */
  strandsA: string;
  strandsB: string;
  /** Paint-loaded tips of each group's strands, drawn from the pivot. */
  tipsA: string;
  tipsB: string;
  /** The dense bristle tuft just below the ferrule, where the strands split from; drawn from the pivot. */
  tuft: string;
  /** Where the bristles start (the twitch pivot), on the brush's own axis. */
  pivotY: number;
}

const SHAPE = {
  // tuftMid and tuftEnd: the bristle tuft's half-width at its middle and end, as multiples of the ferrule's.
  round: {
    strands: 5,
    handleWidth: 10,
    ferruleTop: 11,
    ferruleBottom: 16,
    spreadDeg: 14,
    strandWidth: 5,
    tuftMid: 1.3,
    tuftEnd: 0.95,
  },
  flat: {
    strands: 6,
    handleWidth: 11,
    ferruleTop: 13,
    ferruleBottom: 28,
    spreadDeg: 8,
    strandWidth: 5.5,
    tuftMid: 1.08,
    tuftEnd: 1.02,
  },
  fan: {
    strands: 7,
    handleWidth: 9,
    ferruleTop: 9,
    ferruleBottom: 20,
    spreadDeg: 56,
    strandWidth: 4,
    tuftMid: 1.9,
    tuftEnd: 2.3,
  },
} as const;

/**
 * A brush drawn around its centre, handle up and bristles down. The handle kinks like an old
 * twig; the bristles are unusually long (45% of the length) and split into separate strands.
 * There is no face, limb, claw or spike: just a handle, a ferrule and bristles.
 */
export function brushGeometry(
  shape: BrushShape,
  length: number,
  seed: number,
): BrushGeometry {
  const rand = seeded(seed);
  const s = SHAPE[shape];
  const half = length / 2;
  const bristleLen = length * 0.45;
  const ferruleLen = length * 0.07;
  const ferruleY = half - bristleLen - ferruleLen;
  const pivotY = ferruleY + ferruleLen;

  // The handle: six points from the top to the ferrule, each nudged sideways (the kinks of an
  // old twig), joined by curves through the midpoints so it bends rather than zigzags.
  const points: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const y = -half + ((ferruleY + half) * i) / 5;
    const kink = i === 0 || i === 5 ? 0 : (rand() - 0.5) * length * 0.06;
    points.push([kink, y]);
  }
  const path = (offset: number) => {
    const p = points.map(([x, y]) => [x + offset, y] as const);
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2;
      const my = (p[i][1] + p[i + 1][1]) / 2;
      d += ` Q${f1(p[i][0])} ${f1(p[i][1])} ${f1(mx)} ${f1(my)}`;
    }
    const last = p[p.length - 1];
    return `${d} L${f1(last[0])} ${f1(last[1])}`;
  };

  const ft = s.ferruleTop / 2;
  const fb = s.ferruleBottom / 2;
  const ferrule = `M${f1(-ft)} ${f1(ferruleY)} L${f1(ft)} ${f1(ferruleY)} L${f1(fb)} ${f1(pivotY)} L${f1(-fb)} ${f1(pivotY)} Z`;

  // The tuft: a dense bundle under the ferrule that the long strands split from.
  const tuftLen = bristleLen * 0.34;
  const tuftMid = fb * s.tuftMid;
  const tuftEnd = fb * s.tuftEnd;
  const tuft = `M${f1(-fb)} 0 Q${f1(-tuftMid)} ${f1(tuftLen * 0.5)} ${f1(-tuftEnd)} ${f1(tuftLen)} L${f1(tuftEnd)} ${f1(tuftLen)} Q${f1(tuftMid)} ${f1(tuftLen * 0.5)} ${f1(fb)} 0 Z`;

  const strands: string[] = [];
  const tips: string[] = [];
  for (let i = 0; i < s.strands; i++) {
    const u = i / (s.strands - 1) - 0.5;
    // Strands start inside the tuft and are drawn from the pivot (0,0 of the bristle group), so
    // they twitch about the ferrule.
    const startY = tuftLen * 0.6;
    const baseX = u * tuftEnd * 1.8;
    const angle = (u * s.spreadDeg * Math.PI) / 180;
    const len = (bristleLen - startY) * (0.86 + rand() * 0.24);
    const bend = (rand() - 0.5) * 9;
    const tipX = baseX + Math.sin(angle) * len;
    const tipY = startY + Math.cos(angle) * len;
    const midX = (baseX + tipX) / 2 + bend;
    const midY = (startY + tipY) / 2;
    const w = s.strandWidth / 2;
    strands.push(
      `M${f1(baseX - w)} ${f1(startY)} Q${f1(midX - w * 0.7)} ${f1(midY)} ${f1(tipX)} ${f1(tipY)} Q${f1(midX + w * 0.7)} ${f1(midY)} ${f1(baseX + w)} ${f1(startY)} Z`,
    );
    // The loaded tip: a short tapered smear along the last part of the strand.
    const backX = tipX - Math.sin(angle) * 12;
    const backY = tipY - Math.cos(angle) * 12;
    tips.push(
      `M${f1(backX - w)} ${f1(backY)} Q${f1(tipX - w)} ${f1(tipY - 2)} ${f1(tipX)} ${f1(tipY + 1)} Q${f1(tipX + w)} ${f1(tipY - 2)} ${f1(backX + w)} ${f1(backY)} Z`,
    );
  }
  return {
    handle: path(0),
    rim: path(s.handleWidth * 0.38),
    handleWidth: s.handleWidth,
    ferrule,
    strandsA: strands.filter((_, i) => i % 2 === 0).join(" "),
    strandsB: strands.filter((_, i) => i % 2 === 1).join(" "),
    tipsA: tips.filter((_, i) => i % 2 === 0).join(" "),
    tipsB: tips.filter((_, i) => i % 2 === 1).join(" "),
    tuft,
    pivotY: f1(pivotY),
  };
}
