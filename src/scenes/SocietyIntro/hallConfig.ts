import type { RainArea } from "@/scenes/Opening/components/Rain";
import { seededRandom } from "@/scenes/Opening/seededRandom";

// ═══════════════════════════════════════════════════════════════════════════
// Society Hall layout (design §7.1). Positions are percentages of the 1600×900
// artboard, so they line up with the SVG layers at any screen shape.
// ═══════════════════════════════════════════════════════════════════════════

const pctX = (x: number) => `${String((x / 1600) * 100)}%`;
const pctY = (y: number) => `${String((y / 900) * 100)}%`;

/** The window glass in hall-back.svg: x 690–910, y 170–540, round arch on top. */
export const WINDOW_RAIN_AREA: RainArea = {
  left: pctX(690),
  top: pctY(170),
  width: pctX(220),
  height: pctY(370),
};
export const WINDOW_RAIN_STREAKS = 12;

/** Candle flicker period for the candle layer (design: 2.5–4 s). */
export const CANDLE_FLICKER_S = 3.2;
/** Warm light pools pulse over 6 s. */
export const LIGHT_POOL_PULSE_S = 6;

export interface LightPool {
  /** Centre, % of the artboard */
  x: string;
  y: string;
  /** Diameter, % of the artboard width */
  size: string;
}

/** Warm pools of light around the candles and wall lanterns in hall-candles.svg. */
export const LIGHT_POOLS: readonly LightPool[] = [
  { x: pctX(800), y: pctY(520), size: "24%" },
  { x: pctX(560), y: pctY(470), size: "16%" },
  { x: pctX(1040), y: pctY(470), size: "16%" },
  { x: pctX(285), y: pctY(220), size: "16%" },
];

export interface DustMote {
  left: number;
  top: number;
  /** Diameter in px (2–4) */
  size: number;
  /** Float duration in seconds (6–9) */
  duration: number;
  /** Negative start offset, so the motes don't move together */
  delay: number;
}

export const DUST_MOTE_COUNT = 12;

/** Fixed mote layout, drifting through the candlelit middle of the hall. */
export const DUST_MOTES: readonly DustMote[] = (() => {
  const random = seededRandom(0xd057);
  return Array.from({ length: DUST_MOTE_COUNT }, () => ({
    left: 28 + random() * 44,
    top: 25 + random() * 50,
    size: 2 + random() * 2,
    duration: 6 + random() * 3,
    delay: -random() * 9,
  }));
})();

// ─── Floating lanterns ───────────────────────────────────────────────────────
// Magical lanterns suspended in the air on either side of the conversation
// group. Positions are viewport percentages (they float in the room, not on
// the wall), with separate portrait positions that keep clear of the dialogue.

export interface FloatingLantern {
  /** Centre, % of viewport width / height (landscape) */
  x: number;
  y: number;
  /** Centre in portrait */
  portraitX: number;
  portraitY: number;
  /** Height in size units: 1 unit = min(1vh, 1.5vw) */
  size: number;
  /** 0 = far (small, soft, dim, slow), 1 = near (large, sharp, bright, more parallax) */
  depth: number;
  /** Float period in seconds (independent per lantern) */
  duration: number;
  /** Negative start offset in seconds */
  delay: number;
}

export const FLOATING_LANTERNS: readonly FloatingLantern[] = [
  // Left of the group
  {
    x: 16,
    y: 11,
    portraitX: 12,
    portraitY: 10,
    size: 9,
    depth: 0.6,
    duration: 8.5,
    delay: -2.1,
  },
  {
    x: 6,
    y: 40,
    portraitX: 9,
    portraitY: 68,
    size: 13,
    depth: 1,
    duration: 7.2,
    delay: -5.4,
  },
  {
    x: 12,
    y: 75,
    portraitX: 22,
    portraitY: 84,
    size: 7,
    depth: 0.3,
    duration: 10.4,
    delay: -0.8,
  },
  // Right of the group
  {
    x: 84,
    y: 13,
    portraitX: 88,
    portraitY: 12,
    size: 9,
    depth: 0.6,
    duration: 9.1,
    delay: -6.3,
  },
  {
    x: 93,
    y: 32,
    portraitX: 91,
    portraitY: 70,
    size: 13,
    depth: 1,
    duration: 7.8,
    delay: -3.2,
  },
  {
    x: 96,
    y: 62,
    portraitX: 79,
    portraitY: 86,
    size: 7,
    depth: 0.3,
    duration: 11.2,
    delay: -7.7,
  },
];

/** Pointer parallax: the nearest lanterns shift at most this far. */
export const LANTERN_PARALLAX_PX = { x: 14, y: 7 };
/** Tiny motes drifting around each lantern */
export const LANTERN_MOTES_PER_LANTERN = 3;
