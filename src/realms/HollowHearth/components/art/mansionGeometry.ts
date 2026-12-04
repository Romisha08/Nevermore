// The great Victorian mansion, in the entrance artboard's units (its facade spans x 520 to 1080,
// its ground line is y 500). The hub draws the same mansion small, on its hill (design §5.6), so
// the child recognises the house they have just approached.

export type MansionWindowGroup = "lower" | "middle" | "upper";

export interface MansionWindow {
  group: MansionWindowGroup;
  x: number;
  y: number;
  w: number;
  h: number;
  arch?: boolean;
}

/** Varied sizes and heights, never a matching pair of "eyes" (entrance spec §1.1). */
export const MANSION_WINDOWS: readonly MansionWindow[] = [
  { group: "lower", x: 548, y: 330, w: 44, h: 92, arch: true },
  { group: "lower", x: 620, y: 344, w: 34, h: 74, arch: true },
  { group: "lower", x: 936, y: 338, w: 40, h: 84, arch: true },
  { group: "lower", x: 1000, y: 330, w: 50, h: 96, arch: true },
  { group: "middle", x: 552, y: 250, w: 34, h: 52 },
  { group: "middle", x: 626, y: 262, w: 26, h: 42 },
  { group: "middle", x: 944, y: 254, w: 30, h: 48 },
  { group: "middle", x: 1004, y: 246, w: 40, h: 58 },
  { group: "middle", x: 516, y: 206, w: 18, h: 38, arch: true },
  { group: "middle", x: 1064, y: 212, w: 18, h: 34, arch: true },
  { group: "upper", x: 588, y: 176, w: 22, h: 26, arch: true },
  { group: "upper", x: 988, y: 170, w: 26, h: 30, arch: true },
  { group: "upper", x: 736, y: 116, w: 16, h: 32, arch: true },
  { group: "upper", x: 850, y: 122, w: 14, h: 26, arch: true },
];

/** The great front door: two leaves under a carved porch, 190 × 300, ground line y 500. */
export const MANSION_DOOR = {
  x: 705,
  y: 200,
  width: 190,
  height: 300,
} as const;

/** The clock on the central gable. */
export const MANSION_CLOCK = { x: 800, y: 112, r: 30 } as const;

/** Draws the mansion on the hub's hill: the clock lands on the curiosity at (800, 130). */
export const HUB_MANSION_SCALE = 0.31;
export function hubMansionTransform(): string {
  const s = HUB_MANSION_SCALE;
  return `translate(${(800 - MANSION_CLOCK.x * s).toFixed(2)} ${(130 - MANSION_CLOCK.y * s).toFixed(2)}) scale(${String(s)})`;
}

/** A window's outline (arched or square), optionally grown by `grow` units for its frame. */
export function mansionWindowPath(w: MansionWindow, grow = 0): string {
  const x = w.x - grow;
  const y = w.y - grow;
  const ww = w.w + grow * 2;
  const hh = w.h + grow * 2;
  if (!w.arch)
    return `M${String(x)} ${String(y)} h${String(ww)} v${String(hh)} h${String(-ww)} Z`;
  const r = ww / 2;
  return `M${String(x)} ${String(y + hh)} V${String(y + r)} A${String(r)} ${String(r)} 0 0 1 ${String(x + ww)} ${String(y + r)} V${String(y + hh)} Z`;
}

/** Where a point of the mansion lands in the hub. */
export function toHub(p: { x: number; y: number }): { x: number; y: number } {
  const s = HUB_MANSION_SCALE;
  return {
    x: 800 - MANSION_CLOCK.x * s + p.x * s,
    y: 130 - MANSION_CLOCK.y * s + p.y * s,
  };
}
