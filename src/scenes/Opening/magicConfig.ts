// ═══════════════════════════════════════════════════════════════════════════
// Magical wisps and purple fireflies on the storm scene. Data only.
// Coordinates are on the shared 1600×900 artboard (wisps) or in % of it
// (fireflies), so they stay aligned with the castle at any screen shape.
// Paths keep clear of the castle body (x 630–972, y 150–632) except for
// brief, translucent passes around the tower tops, and clear of the lantern
// at the bottom centre.
// ═══════════════════════════════════════════════════════════════════════════

export type MagicLayer = "back" | "front";

// ─── Wisps ───────────────────────────────────────────────────────────────────

export interface Wisp {
  /** SVG path on the 1600×900 artboard */
  path: string;
  layer: MagicLayer;
  /** One pass plus a quiet pause, in seconds */
  duration: number;
  /** Negative start offset, so the wisps never move together */
  delay: number;
}

export const WISPS: readonly Wisp[] = [
  // Looping around the left turret
  {
    path: "M 380 430 C 470 300 560 250 640 300 C 700 340 668 420 604 440 C 540 460 500 380 560 330",
    layer: "back",
    duration: 19,
    delay: -3,
  },
  // Looping around the right turret
  {
    path: "M 1240 470 C 1120 330 1020 270 962 312 C 904 354 932 432 1002 432 C 1072 432 1082 352 1032 320",
    layer: "back",
    duration: 23,
    delay: -12,
  },
  // A high arc over the tower tops
  {
    path: "M 500 240 C 610 120 760 92 860 118 C 960 146 1040 210 1140 188",
    layer: "back",
    duration: 27,
    delay: -19,
  },
  // Low along the hill, below the castle
  {
    path: "M 470 700 C 590 640 710 712 800 680 C 890 648 990 708 1120 664",
    layer: "back",
    duration: 21,
    delay: -8,
  },
  // Foreground, sweeping in from the left
  {
    path: "M -80 620 C 150 540 330 700 520 660 C 620 640 660 690 700 724",
    layer: "front",
    duration: 25,
    delay: -15,
  },
  // Foreground, sweeping in from the right
  {
    path: "M 1680 520 C 1460 600 1320 480 1180 560 C 1080 616 1020 580 960 612",
    layer: "front",
    duration: 29,
    delay: -4,
  },
];

/**
 * The strokes that make one wisp, from the faint wide tail to the bright head.
 * Lengths are in units of a path normalised to 1000 (pathLength), so a wisp's
 * trail is the same share of its path at any screen size.
 */
export const WISP_STROKES = [
  { length: 260, width: 12, colour: "#9B6DFF", opacity: 0.14 },
  { length: 130, width: 6, colour: "#C4A8FF", opacity: 0.3 },
  { length: 18, width: 18, colour: "#C4A8FF", opacity: 0.22 },
  { length: 40, width: 3, colour: "#EEF0F8", opacity: 0.8 },
] as const;

export const WISP_PATH_LENGTH = 1000;
/** The longest stroke: a pass ends when it has fully left the path. */
export const WISP_MAX_STROKE = 260;

// ─── Fireflies ───────────────────────────────────────────────────────────────

export type FireflyDrift = "a" | "b" | "c";

export interface Firefly {
  /** Position, % of the artboard */
  x: number;
  y: number;
  layer: MagicLayer;
  /** 0 = far (small, faint), 1 = near (larger, brighter) */
  depth: number;
  drift: FireflyDrift;
  /** Drift period in seconds */
  driftS: number;
  /** Brightness pulse period in seconds */
  pulseS: number;
  /** Negative start offset in seconds */
  delay: number;
  /** Cluster members start this far from the cluster centre (px) and gather mid-cycle */
  cluster?: { dx: number; dy: number; periodS: number; delay: number };
}

const CLUSTER_A = { periodS: 17, delay: -4 };
const CLUSTER_B = { periodS: 21, delay: -13 };

/** Ten sparse fireflies around the trees and outer grounds, clear of the castle, path, lantern and caption. */
export const FIREFLIES: readonly Firefly[] = [
  // Around the left tree
  {
    x: 13,
    y: 63,
    layer: "back",
    depth: 0.5,
    drift: "a",
    driftS: 11,
    pulseS: 3.4,
    delay: -2,
  },
  {
    x: 17.5,
    y: 67,
    layer: "back",
    depth: 0.6,
    drift: "b",
    driftS: 14,
    pulseS: 4.1,
    delay: -7,
  },
  // Around the right tree
  {
    x: 82,
    y: 62,
    layer: "back",
    depth: 0.5,
    drift: "b",
    driftS: 12,
    pulseS: 3.1,
    delay: -5,
  },
  {
    x: 87,
    y: 66.5,
    layer: "back",
    depth: 0.6,
    drift: "c",
    driftS: 10,
    pulseS: 4.4,
    delay: -1,
  },
  // Cluster A, left of the path: forms and disperses
  {
    x: 24,
    y: 73,
    layer: "back",
    depth: 0.5,
    drift: "a",
    driftS: 9,
    pulseS: 3,
    delay: -1,
    cluster: { dx: -46, dy: -20, ...CLUSTER_A },
  },
  {
    x: 24,
    y: 73,
    layer: "back",
    depth: 0.5,
    drift: "b",
    driftS: 10,
    pulseS: 3.7,
    delay: -3,
    cluster: { dx: 38, dy: -34, ...CLUSTER_A },
  },
  // Cluster B, right of the path
  {
    x: 75,
    y: 82,
    layer: "back",
    depth: 0.55,
    drift: "b",
    driftS: 10,
    pulseS: 3.2,
    delay: -4,
    cluster: { dx: 44, dy: -26, ...CLUSTER_B },
  },
  {
    x: 75,
    y: 82,
    layer: "back",
    depth: 0.5,
    drift: "c",
    driftS: 12,
    pulseS: 3.9,
    delay: -6,
    cluster: { dx: -40, dy: -30, ...CLUSTER_B },
  },
  // Foreground, near the edges: larger and softer
  {
    x: 7,
    y: 82,
    layer: "front",
    depth: 0.9,
    drift: "c",
    driftS: 13,
    pulseS: 4.6,
    delay: -3,
  },
  {
    x: 93,
    y: 77,
    layer: "front",
    depth: 0.9,
    drift: "a",
    driftS: 15,
    pulseS: 4.2,
    delay: -9,
  },
];

/** Firefly halo diameter in px: nearer fireflies are larger (8–18 px). */
export function fireflySize(depth: number): number {
  return Math.round(8 + 10 * depth);
}

// ─── Lantern tap: fireflies gather and wisps swirl ───────────────────────────

/** How long the gathering lasts (it never delays the opening sequence). */
export const GATHER_MS = 2600;
export const GATHER_FIREFLIES = 10;
export const GATHER_WISPS = 3;
