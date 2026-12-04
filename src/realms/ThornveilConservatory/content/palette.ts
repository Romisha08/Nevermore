import { SHARED_ART_PALETTE } from "@core/realm/palette";
import type { RealmPalette } from "@core/realm/types";
import {
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_MOSS_GREEN,
  COLOR_MOSS_GREEN_LIGHT,
  COLOR_NIGHT_DEEP,
  COLOR_REALM_CONSERVATORY_PRIMARY,
} from "@core/tokens";

// The Thornveil Conservatory art colours (design §5.4 and its §9.5 palette table). Decorative
// only: they never carry text and never carry meaning. Colours used only by this realm live here,
// not in tokens.ts (the Crypt and Athenaeum precedent).

/** Realm-only entries, exposed on the stage as --art-<name>. */
export const THORNVEIL_PALETTE = {
  // Approved in design §9.5 for the Conservatory.
  emerald: "#2E8F6A",
  "lavender-muted": "#A99BC9",
  "turquoise-glow": "#5FD3C4",
  // The entrance starts on absolute black (approved visual direction).
  void: "#000000",
  "forest-deep": "#0F1E14",
  "teal-muted": "#3C7A74",
  "teal-deep": "#163A38",
  iron: "#121716",
  "iron-edge": "#34504B",
  "antique-gold": "#B8914A",
  "bud-green": "#C9E39A",
  // The garden at night: moonlit sky, old stone, bark and soil.
  "sky-deep": "#07131A",
  "sky-mid": "#12303A",
  "stone-dark": "#26302E",
  "stone-mid": "#4A5753",
  "stone-light": "#7E8C84",
  bark: "#2A2119",
  "bark-light": "#4C3B2A",
  "water-deep": "#0B2A30",
} as const satisfies RealmPalette;

/** Every colour the Thornveil code may use (the hex scan's allow-list). */
export const THORNVEIL_COLOURS: ReadonlySet<string> = new Set([
  ...Object.values(THORNVEIL_PALETTE),
  ...Object.values(SHARED_ART_PALETTE),
]);

const P = THORNVEIL_PALETTE;
const S = SHARED_ART_PALETTE;

/** Named colours for code-drawn parts, so components never hold stray hex. */
export const THORNVEIL_INK = {
  void: P.void,
  night: COLOR_NIGHT_DEEP,
  forestDeep: P["forest-deep"],
  forest: COLOR_REALM_CONSERVATORY_PRIMARY,
  moss: COLOR_MOSS_GREEN,
  mossLight: COLOR_MOSS_GREEN_LIGHT,
  emerald: P.emerald,
  teal: P["teal-muted"],
  tealDeep: P["teal-deep"],
  turquoise: P["turquoise-glow"],
  lavender: P["lavender-muted"],
  rose: S["dusty-rose"],
  iron: P.iron,
  ironEdge: P["iron-edge"],
  gold: P["antique-gold"],
  glow: S["glow-gold"],
  budGreen: P["bud-green"],
  amber: COLOR_LANTERN_AMBER,
  amberLight: COLOR_LANTERN_AMBER_LIGHT,
  moon: S["silver-moon"],
  skyDeep: P["sky-deep"],
  skyMid: P["sky-mid"],
  stoneDark: P["stone-dark"],
  stone: P["stone-mid"],
  stoneLight: P["stone-light"],
  bark: P.bark,
  barkLight: P["bark-light"],
  water: P["water-deep"],
} as const;
