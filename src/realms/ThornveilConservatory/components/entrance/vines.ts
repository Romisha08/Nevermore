// Thorn vines and ivy for the gate, on the gate's 1200×1000 artboard. The left side is authored
// here; the right side is its mirror image, so the gate stays symmetrical.

export const GATE_W = 1200;
export const GATE_H = 1000;
/** The flower sits at the seam between the panels, on the medallion. */
export const FLOWER_AT = { x: 600, y: 560 } as const;

type Pt = readonly [number, number];
export type Curve = readonly [Pt, Pt, Pt, Pt];

/** Left-side vine stems (cubic Béziers), from the pillar base up across the panel to the seam. */
export const LEFT_VINES: readonly Curve[] = [
  [
    [120, 1000],
    [40, 760],
    [330, 760],
    [548, 612],
  ],
  [
    [70, 820],
    [220, 600],
    [150, 390],
    [420, 300],
  ],
  [
    [150, 330],
    [260, 190],
    [420, 200],
    [590, 112],
  ],
  [
    [250, 1000],
    [330, 880],
    [470, 905],
    [578, 760],
  ],
  [
    [60, 560],
    [210, 520],
    [300, 470],
    [520, 470],
  ],
];

export interface Placed {
  x: number;
  y: number;
  /** Degrees. */
  angle: number;
  size: number;
}

function at(c: Curve, t: number): Pt {
  const u = 1 - t;
  const x =
    u * u * u * c[0][0] +
    3 * u * u * t * c[1][0] +
    3 * u * t * t * c[2][0] +
    t * t * t * c[3][0];
  const y =
    u * u * u * c[0][1] +
    3 * u * u * t * c[1][1] +
    3 * u * t * t * c[2][1] +
    t * t * t * c[3][1];
  return [x, y];
}

function heading(c: Curve, t: number): number {
  const u = 1 - t;
  const dx =
    3 * u * u * (c[1][0] - c[0][0]) +
    6 * u * t * (c[2][0] - c[1][0]) +
    3 * t * t * (c[3][0] - c[2][0]);
  const dy =
    3 * u * u * (c[1][1] - c[0][1]) +
    6 * u * t * (c[2][1] - c[1][1]) +
    3 * t * t * (c[3][1] - c[2][1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

export function curvePath(c: Curve): string {
  return `M${String(c[0][0])} ${String(c[0][1])} C${c
    .slice(1)
    .map((p) => `${String(p[0])} ${String(p[1])}`)
    .join(" ")}`;
}

/** Leaves alternate sides along each stem, smaller towards the tip. */
export function leavesOf(c: Curve, count: number): Placed[] {
  const out: Placed[] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.1 + (i / count) * 0.86;
    const [x, y] = at(c, t);
    const side = i % 2 === 0 ? -1 : 1;
    out.push({ x, y, angle: heading(c, t) + side * 55, size: 1.35 - t * 0.6 });
  }
  return out;
}

/** Small thorns between the leaves, pointing out from the stem. */
export function thornsOf(c: Curve, count: number): Placed[] {
  const out: Placed[] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.15 + ((i + 0.5) / count) * 0.8;
    const [x, y] = at(c, t);
    const side = i % 2 === 0 ? 1 : -1;
    out.push({
      x,
      y,
      angle: heading(c, t) + side * 90 + 90,
      size: 1 - t * 0.4,
    });
  }
  return out;
}

/** The mirror of a left-side curve, for the right side. */
export function mirror(c: Curve): Curve {
  const m = (p: Pt): Pt => [GATE_W - p[0], p[1]];
  return [m(c[0]), m(c[1]), m(c[2]), m(c[3])];
}
