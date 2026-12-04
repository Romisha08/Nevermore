import { CRYPT_OVERLAYS } from "../../content/layers";
import {
  CHARACTER_BUTTON_OFFSET,
  CURIOSITIES,
  HOTSPOTS,
  HOTSPOT_HIT_DIAMETER,
  TICK_TOCK_AT,
} from "../../content/layout";
import { numeralSweep } from "./digits";
import type { NumeralSpot } from "./digits";
import { ACTIVITY_STRUCTURES, BRIDGE_GAP } from "./geometry";

// Where the floating numerals may never go (review fix, task 4.1). Pure, in artboard units,
// so the rule is tested without a DOM. Numerals are decoration: keeping them away from every
// activity, control and banner means they can never read as an answer or a hint.

export type KeepOut =
  | { id: string; kind: "circle"; x: number; y: number; r: number }
  | {
      id: string;
      kind: "rect";
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    };

/** Space left around a hit circle or marker. */
const MARGIN = 16;
/** The curiosity buttons use the 124-unit minimum. */
const CURIOSITY_R = 62;

export const NUMERAL_KEEP_OUT: readonly KeepOut[] = [
  ...Object.entries(HOTSPOTS).map(
    ([id, p]): KeepOut => ({
      id: `hotspot:${id}`,
      kind: "circle",
      x: p.x,
      y: p.y,
      r: HOTSPOT_HIT_DIAMETER / 2 + MARGIN,
    }),
  ),
  ...Object.entries(ACTIVITY_STRUCTURES).flatMap(([id, rects]) =>
    rects.map(
      (r, i): KeepOut => ({
        id: `structure:${id}:${String(i)}`,
        kind: "rect",
        x0: r.x0 - MARGIN,
        y0: r.y0 - MARGIN,
        x1: r.x1 + MARGIN,
        y1: r.y1 + MARGIN,
      }),
    ),
  ),
  {
    id: "character",
    kind: "circle",
    x: TICK_TOCK_AT.x,
    y: TICK_TOCK_AT.y - CHARACTER_BUTTON_OFFSET,
    r: CURIOSITY_R + MARGIN,
  },
  ...CURIOSITIES.map(
    (c): KeepOut => ({
      id: `curiosity:${c.id}`,
      kind: "circle",
      x: c.x,
      y: c.y,
      r: CURIOSITY_R + MARGIN,
    }),
  ),
  // The bridge interaction area: the deck gap and the deck either side of it.
  {
    id: "bridge",
    kind: "rect",
    x0: BRIDGE_GAP.x0 - 60,
    y0: BRIDGE_GAP.top - 80,
    x1: BRIDGE_GAP.x1 + 60,
    y1: BRIDGE_GAP.bottom + 40,
  },
  ...CRYPT_OVERLAYS.filter((o) => o.id.startsWith("banner-")).map(
    (o): KeepOut => ({
      id: o.id,
      kind: "rect",
      x0: o.x - o.width / 2,
      y0: o.y - o.height / 2,
      x1: o.x + o.width / 2,
      y1: o.y + o.height / 2,
    }),
  ),
  // The top HUD row (Back, the realm name, lanterns, Still scene) and the bottom tray row.
  { id: "hud-top", kind: "rect", x0: 0, y0: 0, x1: 1600, y1: 110 },
  { id: "hud-tray", kind: "rect", x0: 0, y0: 790, x1: 1600, y1: 900 },
  // The central column, where the activities, Tick-Tock and his greeting bubble live.
  { id: "central-column", kind: "rect", x0: 592, y0: 0, x1: 1008, y1: 900 },
];

function hits(box: ReturnType<typeof numeralSweep>, z: KeepOut): boolean {
  if (z.kind === "rect")
    return box.x0 < z.x1 && box.x1 > z.x0 && box.y0 < z.y1 && box.y1 > z.y0;
  const nx = Math.max(box.x0, Math.min(z.x, box.x1));
  const ny = Math.max(box.y0, Math.min(z.y, box.y1));
  return (z.x - nx) ** 2 + (z.y - ny) ** 2 < z.r ** 2;
}

/** Every keep-out zone each numeral crosses at any point of its rise, as "digit → zone" strings. */
export function numeralConflicts(
  spots: readonly NumeralSpot[],
  zones: readonly KeepOut[] = NUMERAL_KEEP_OUT,
): string[] {
  return spots.flatMap((s) =>
    zones
      .filter((z) => hits(numeralSweep(s), z))
      .map((z) => `${String(s.digit)} → ${z.id}`),
  );
}
