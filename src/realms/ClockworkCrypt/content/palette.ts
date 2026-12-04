import { SHARED_ART_PALETTE } from "@core/realm/palette";
import type { RealmPalette } from "@core/realm/types";
import {
  COLOR_COPPER_RUST,
  COLOR_GHOST_WHITE,
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_MIST_BLUE,
  COLOR_NIGHT_DEEP,
  COLOR_NIGHT_MID,
} from "@core/tokens";

// The Clockwork Crypt art colours (design §5.3, §9.5, amendment A8). Decorative
// only: they never carry text and never carry meaning (D26 for wine-red).

/** Realm-only entries (design §9.5, plus `wine-red` from amendment A8). */
export const CRYPT_PALETTE = {
  "teal-deep": "#123A40",
  "navy-deep": "#101C3A",
  bronze: "#A9742F",
  brass: "#D4A24C",
  // Banners, a few window panes, platform trims and some leaves. Decoration only (D26).
  "wine-red": "#7A2236",
} as const satisfies RealmPalette;

/** Every colour the Crypt code, SVG art and the entrance may use (the hex scan's allow-list). */
export const CRYPT_COLOURS: ReadonlySet<string> = new Set([
  ...Object.values(CRYPT_PALETTE),
  ...Object.values(SHARED_ART_PALETTE),
  COLOR_COPPER_RUST,
  COLOR_GHOST_WHITE,
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_MIST_BLUE,
  COLOR_NIGHT_DEEP,
  COLOR_NIGHT_MID,
]);

/** Named colours for code-drawn parts, so components never hold stray hex. */
export const CRYPT_INK = {
  teal: CRYPT_PALETTE["teal-deep"],
  navy: CRYPT_PALETTE["navy-deep"],
  bronze: CRYPT_PALETTE.bronze,
  brass: CRYPT_PALETTE.brass,
  wine: CRYPT_PALETTE["wine-red"],
  copper: COLOR_COPPER_RUST,
  amber: COLOR_LANTERN_AMBER,
  amberLight: COLOR_LANTERN_AMBER_LIGHT,
  gold: SHARED_ART_PALETTE["glow-gold"],
  moon: SHARED_ART_PALETTE["silver-moon"],
  ghost: COLOR_GHOST_WHITE,
  mist: COLOR_MIST_BLUE,
  night: COLOR_NIGHT_DEEP,
  nightMid: COLOR_NIGHT_MID,
} as const;
