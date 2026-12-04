import type { CSSProperties } from "react";

import { WILDS_INK } from "../content/palette";

// Each activity board's colours (visual pass): moonlit blue and teal, warm
// orange and amber, deep emerald and green. wilds.css reads them as --wl-*.
// Text on every panel stays parchment-light on a dark fill (WCAG 1.4.3).

export type BoardTheme = "paths" | "fireflies" | "riddles";

/** A colour with an alpha channel, as #RRGGBBAA. */
const a = (hex: string, alpha: number) =>
  `${hex}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;

const I = WILDS_INK;
const THEMES: Record<BoardTheme, Record<string, string>> = {
  paths: {
    "panel-top": a(I.nightBlue, 0.9),
    panel: a(I.midnight, 0.95),
    edge: I.steel,
    "edge-soft": a(I.cyan, 0.14),
    shadow: a(I.night, 0.8),
    inner: a(I.cyan, 0.08),
    slot: I.deepTeal,
    "slot-top": I.nightBlue,
    "slot-edge": I.steel,
    accent: I.cyan,
    glow: a(I.cyan, 0.45),
    piece: I.midnight,
    "piece-top": I.nightBlue,
    "piece-edge": I.mistLight,
  },
  fireflies: {
    "panel-top": a(I.burgundy, 0.85),
    panel: a(I.deepBurgundy, 0.92),
    edge: I.amber,
    "edge-soft": a(I.amberLight, 0.14),
    shadow: a(I.deepBurgundy, 0.8),
    inner: a(I.ember, 0.12),
    slot: I.umber,
    "slot-top": I.burgundy,
    "slot-edge": I.copper,
    accent: I.amberLight,
    glow: a(I.amberLight, 0.5),
    piece: I.deepBurgundy,
    "piece-top": I.umber,
    "piece-edge": I.copper,
  },
  riddles: {
    "panel-top": a(I.forest, 0.9),
    panel: a(I.emeraldDeep, 0.95),
    edge: I.emerald,
    "edge-soft": a(I.runeGreen, 0.14),
    shadow: a(I.night, 0.8),
    inner: a(I.runeGreen, 0.08),
    slot: I.emeraldDeep,
    "slot-top": I.forest,
    "slot-edge": I.emerald,
    accent: I.gold,
    glow: a(I.runeGreen, 0.4),
    piece: I.emeraldDeep,
    "piece-top": I.forest,
    "piece-edge": I.lime,
  },
};

/** The CSS variables for a board's root element. */
export function boardStyle(theme: BoardTheme): CSSProperties {
  return Object.fromEntries(
    Object.entries(THEMES[theme]).map(([k, v]) => [`--wl-${k}`, v]),
  );
}

/** Shared classes for a board panel (padding and layout; colours come from the theme). */
export const BOARD_PANEL =
  "flex w-full flex-col items-center gap-space-4 px-space-5 py-space-5";
