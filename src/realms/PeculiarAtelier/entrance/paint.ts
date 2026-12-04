// The paint of "The Living Brushes" (Spec 04 PA1, design §5.5.1): the strokes that build the
// doorway, the splatters the brushes fling and the slow drips. Every mark is a filled SVG path
// built here from a seeded generator: tapered loaded strokes with dry-brush tails, irregular
// splats with teardrop spatter, and drips that stretch and bead. No particles, dots or circles.
// Pure, so the timing limits are tested without a browser. Units are artboard units.

import { seeded } from "./brushes";

export type Pt = readonly [number, number];
/** The paint colours (names from ATELIER_INK). */
export type PaintInk = "violet" | "copper" | "rose" | "cream" | "amber";

export interface StrokeSpec {
  id: string;
  /** The centre line, in the order it is painted. */
  points: readonly Pt[];
  width: number;
  ink: PaintInk;
  /** When the stroke starts to be painted, and how long it takes. */
  at: number;
  grow: number;
  /** Part of the doorway's painted panel, which dissolves as the doorway opens. */
  panel: boolean;
  /** Ends in a streaky dry-brush tail. */
  dry: boolean;
  lite: boolean;
  seed: number;
}

export interface SplatSpec {
  id: string;
  x: number;
  y: number;
  /** Degrees: the direction the spatter flies (the way it was flung). */
  angle: number;
  size: number;
  ink: PaintInk;
  /** The moment it lands; its sound cue plays at the same moment. */
  at: number;
  lite: boolean;
  seed: number;
}

export interface DripSpec {
  id: string;
  x: number;
  y: number;
  length: number;
  width: number;
  ink: PaintInk;
  at: number;
  /** How long the drip takes to run its length. */
  run: number;
  lite: boolean;
  seed: number;
}

/** A splash grows over this long (design §5.5.1: 150 to 300 ms), then keeps spreading slowly. */
export const SPLAT_GROW_S = 0.22;
export const SPLAT_SPREAD_S = 1.4;

/** The doorway's opening: the hole the kingdom is first seen through (centre near 800, 460). */
export const DOORWAY_HOLE =
  "M690 690 L690 430 Q690 320 800 250 Q910 320 910 430 L910 690 Z";
/** Centre of the opening, which is also the artboard centre, so the camera zooms through it. */
export const DOORWAY_CENTRE: Pt = [800, 450];

export const STROKES: readonly StrokeSpec[] = [
  // The painted panel: three broad loaded strokes, bottom to top.
  {
    id: "panel-centre",
    points: [
      [800, 700],
      [806, 520],
      [797, 340],
      [800, 262],
    ],
    width: 124,
    ink: "rose",
    at: 2.8,
    grow: 0.32,
    panel: true,
    dry: false,
    lite: true,
    seed: 101,
  },
  {
    id: "panel-left",
    points: [
      [734, 706],
      [726, 540],
      [734, 400],
      [762, 318],
    ],
    width: 96,
    ink: "violet",
    at: 3.0,
    grow: 0.3,
    panel: true,
    dry: false,
    lite: true,
    seed: 102,
  },
  {
    id: "panel-right",
    points: [
      [866, 706],
      [874, 540],
      [866, 400],
      [838, 318],
    ],
    width: 96,
    ink: "rose",
    at: 3.2,
    grow: 0.3,
    panel: true,
    dry: false,
    lite: true,
    seed: 103,
  },
  // The frame: copper jambs that meet at the gothic point.
  {
    id: "frame-left",
    points: [
      [655, 736],
      [651, 560],
      [656, 430],
      [700, 300],
      [800, 206],
    ],
    width: 34,
    ink: "copper",
    at: 3.3,
    grow: 0.3,
    panel: false,
    dry: true,
    lite: true,
    seed: 104,
  },
  {
    id: "frame-right",
    points: [
      [945, 736],
      [949, 560],
      [944, 430],
      [900, 300],
      [800, 206],
    ],
    width: 34,
    ink: "copper",
    at: 3.45,
    grow: 0.3,
    panel: false,
    dry: true,
    lite: true,
    seed: 105,
  },
  {
    id: "threshold",
    points: [
      [598, 744],
      [800, 736],
      [1002, 745],
    ],
    width: 30,
    ink: "copper",
    at: 3.7,
    grow: 0.25,
    panel: false,
    dry: true,
    lite: false,
    seed: 106,
  },
  // The paper-cream inner edge.
  {
    id: "edge-left",
    points: [
      [690, 692],
      [689, 520],
      [692, 430],
      [735, 320],
      [800, 252],
    ],
    width: 9,
    ink: "cream",
    at: 3.85,
    grow: 0.25,
    panel: false,
    dry: false,
    lite: false,
    seed: 107,
  },
  {
    id: "edge-right",
    points: [
      [910, 692],
      [911, 520],
      [908, 430],
      [865, 320],
      [800, 252],
    ],
    width: 9,
    ink: "cream",
    at: 3.95,
    grow: 0.25,
    panel: false,
    dry: false,
    lite: false,
    seed: 108,
  },
  // The flourish: the top strokes curl over the point.
  {
    id: "flourish",
    points: [
      [800, 206],
      [768, 166],
      [796, 134],
      [838, 150],
      [830, 182],
      [806, 176],
    ],
    width: 16,
    ink: "copper",
    at: 4.05,
    grow: 0.25,
    panel: false,
    dry: false,
    lite: true,
    seed: 109,
  },
];

export const SPLATS: readonly SplatSpec[] = [
  {
    id: "splat-1",
    x: 560,
    y: 330,
    angle: 25,
    size: 58,
    ink: "violet",
    at: 2.65,
    lite: true,
    seed: 201,
  },
  {
    id: "splat-2",
    x: 1062,
    y: 610,
    angle: 200,
    size: 66,
    ink: "rose",
    at: 3.05,
    lite: true,
    seed: 202,
  },
  {
    id: "splat-3",
    x: 1004,
    y: 238,
    angle: 150,
    size: 44,
    ink: "amber",
    at: 3.55,
    lite: true,
    seed: 203,
  },
];

export const DRIPS: readonly DripSpec[] = [
  {
    id: "drip-1",
    x: 556,
    y: 356,
    length: 112,
    width: 12,
    ink: "violet",
    at: 2.9,
    run: 2.2,
    lite: false,
    seed: 301,
  },
  {
    id: "drip-2",
    x: 1060,
    y: 646,
    length: 138,
    width: 14,
    ink: "rose",
    at: 3.35,
    run: 2.4,
    lite: false,
    seed: 302,
  },
  // The drip whose bead forms with the drip cue at 3.9 s.
  {
    id: "drip-3",
    x: 702,
    y: 752,
    length: 118,
    width: 12,
    ink: "copper",
    at: 3.9,
    run: 1.8,
    lite: true,
    seed: 303,
  },
  {
    id: "drip-4",
    x: 904,
    y: 750,
    length: 96,
    width: 10,
    ink: "cream",
    at: 4.1,
    run: 1.6,
    lite: false,
    seed: 304,
  },
];

export function paintFor(lite: boolean) {
  const keep = <T extends { lite: boolean }>(list: readonly T[]) =>
    lite ? list.filter((p) => p.lite) : list;
  return { strokes: keep(STROKES), splats: keep(SPLATS), drips: keep(DRIPS) };
}

// ─── Geometry ────────────────────────────────────────────────────────────────

const f1 = (n: number) => Math.round(n * 10) / 10;

/** A closed outline smoothed with quadratic curves through the midpoints (no straight polygon edges). */
function smoothClosed(points: readonly Pt[]): string {
  const n = points.length;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(points[n - 1], points[0]);
  let d = `M${f1(start[0])} ${f1(start[1])}`;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const m = mid(p, points[(i + 1) % n]);
    d += ` Q${f1(p[0])} ${f1(p[1])} ${f1(m[0])} ${f1(m[1])}`;
  }
  return `${d} Z`;
}

/** Catmull-Rom samples along a centre line. */
function sampleLine(points: readonly Pt[], count: number): Pt[] {
  const out: Pt[] = [];
  const segs = points.length - 1;
  for (let i = 0; i < count; i++) {
    const u = (i / (count - 1)) * segs;
    const s = Math.min(segs - 1, Math.floor(u));
    const t = u - s;
    const p0 = points[Math.max(0, s - 1)];
    const p1 = points[s];
    const p2 = points[s + 1];
    const p3 = points[Math.min(points.length - 1, s + 2)];
    const c = (a: number, b: number, cc: number, dd: number) =>
      0.5 *
      (2 * b +
        (-a + cc) * t +
        (2 * a - 5 * b + 4 * cc - dd) * t * t +
        (-a + 3 * b - 3 * cc + dd) * t * t * t);
    out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
  }
  return out;
}

/** A loaded stroke: blunt and full at the start, tapering to the tail, with a wobbly edge. */
function strokeWidthAt(u: number): number {
  if (u < 0.1) return 0.7 + 0.3 * (u / 0.1);
  return 1 - 0.8 * ((u - 0.1) / 0.9) ** 1.7;
}

export interface Placed {
  /** Where the mark is anchored, and its rotation in degrees. */
  x: number;
  y: number;
  angle: number;
  /** The path in the mark's own frame: it starts at 0,0 and runs along +x. */
  d: string;
}

/**
 * A stroke in its own frame (running along +x from its start), so growing it with scaleX from
 * its left edge reads as the brush painting it. Dry strokes end in separate bristle streaks.
 */
export function strokeGeometry(spec: StrokeSpec): Placed {
  const rand = seeded(spec.seed);
  const first = spec.points[0];
  const last = spec.points[spec.points.length - 1];
  const angle = Math.atan2(last[1] - first[1], last[0] - first[0]);
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const local = spec.points.map(([x, y]): Pt => {
    const dx = x - first[0];
    const dy = y - first[1];
    return [dx * cos - dy * sin, dx * sin + dy * cos];
  });
  const count = 28;
  const line = sampleLine(local, count);
  const normals = line.map((_, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(count - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const len = Math.hypot(tx, ty) || 1;
    return [-ty / len, tx / len] as Pt;
  });
  const bodyEnd = spec.dry ? Math.round(count * 0.72) : count;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < bodyEnd; i++) {
    const u = i / (count - 1);
    const w = (spec.width / 2) * strokeWidthAt(u);
    const p = line[i];
    const n = normals[i];
    const wl = w * (0.9 + rand() * 0.2);
    const wr = w * (0.9 + rand() * 0.2);
    left.push([p[0] + n[0] * wl, p[1] + n[1] * wl]);
    right.push([p[0] - n[0] * wr, p[1] - n[1] * wr]);
  }
  const tail = line[bodyEnd - 1];
  let d = smoothClosed([...left, tail, ...right.reverse()]);
  if (spec.dry) {
    // The dry-brush tail: four separate streaks with gaps between them.
    const from = Math.round(count * 0.6);
    for (const lane of [-0.38, -0.12, 0.16, 0.4]) {
      const streak: Pt[] = [];
      const back: Pt[] = [];
      const end = count - 1 - Math.floor(rand() * 4);
      for (let i = from; i <= end; i++) {
        const u = i / (count - 1);
        const w = (spec.width / 2) * strokeWidthAt(u);
        const p = line[i];
        const n = normals[i];
        const centre = lane * spec.width;
        const sw = Math.max(
          0.6,
          w * 0.16 * (1 - (i - from) / (end - from + 1)),
        );
        streak.push([p[0] + n[0] * (centre + sw), p[1] + n[1] * (centre + sw)]);
        back.push([p[0] + n[0] * (centre - sw), p[1] + n[1] * (centre - sw)]);
      }
      d += ` ${smoothClosed([...streak, ...back.reverse()])}`;
    }
  }
  return { x: first[0], y: first[1], angle: (angle * 180) / Math.PI, d };
}

/** A splat centred on 0,0: an irregular body and teardrop spatter flung along `angle`. */
export function splatGeometry(spec: SplatSpec): Placed {
  const rand = seeded(spec.seed);
  const r = spec.size / 2;
  const body: Pt[] = [];
  const lobes = 15;
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const rr = r * (0.62 + rand() * 0.55);
    body.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.86]);
  }
  let d = smoothClosed(body);
  const dir = (spec.angle * Math.PI) / 180;
  const drops = 8;
  for (let i = 0; i < drops; i++) {
    const a = dir + (rand() - 0.5) * 1.8;
    const dist = r * (1.25 + rand() * 1.4);
    const len = r * (0.35 + rand() * 0.6);
    const w = r * (0.08 + rand() * 0.14);
    const tipX = Math.cos(a) * (dist - len);
    const tipY = Math.sin(a) * (dist - len);
    const headX = Math.cos(a) * dist;
    const headY = Math.sin(a) * dist;
    const nx = -Math.sin(a) * w;
    const ny = Math.cos(a) * w;
    // A teardrop: a sharp tail toward the body and a rounded head flying outward.
    d += ` ${smoothClosed([
      [tipX, tipY],
      [headX - Math.cos(a) * w + nx, headY - Math.sin(a) * w + ny],
      [
        headX + Math.cos(a) * w * 0.9 + nx * 0.6,
        headY + Math.sin(a) * w * 0.9 + ny * 0.6,
      ],
      [headX + Math.cos(a) * w * 1.1, headY + Math.sin(a) * w * 1.1],
      [
        headX + Math.cos(a) * w * 0.9 - nx * 0.6,
        headY + Math.sin(a) * w * 0.9 - ny * 0.6,
      ],
      [headX - Math.cos(a) * w - nx, headY - Math.sin(a) * w - ny],
    ])}`;
  }
  return { x: spec.x, y: spec.y, angle: 0, d };
}

/** A drip's run (from 0,0 straight down) and its bead, which rides down as the run stretches. */
export function dripGeometry(spec: DripSpec): {
  x: number;
  y: number;
  run: string;
  bead: string;
} {
  const rand = seeded(spec.seed);
  const w = spec.width / 2;
  const L = spec.length;
  const left: Pt[] = [];
  const right: Pt[] = [];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ww = w * (1 - 0.5 * u) * (0.9 + rand() * 0.2);
    const wobble = (rand() - 0.5) * 2.4;
    left.push([-ww + wobble, u * L]);
    right.push([ww + wobble, u * L]);
  }
  const run = smoothClosed([[0, -w * 0.6], ...right, ...left.reverse()]);
  const b = w * 1.15;
  const bead = smoothClosed([
    [0, -b * 1.6],
    [b * 0.7, -b * 0.4],
    [b, b * 0.3],
    [b * 0.55, b * 0.95],
    [0, b * 1.1],
    [-b * 0.55, b * 0.95],
    [-b, b * 0.3],
    [-b * 0.7, -b * 0.4],
  ]);
  return { x: spec.x, y: spec.y, run, bead };
}
