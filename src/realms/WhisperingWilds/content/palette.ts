import { SHARED_ART_PALETTE } from "@core/realm/palette";
import type { RealmPalette } from "@core/realm/types";
import {
  COLOR_COPPER_RUST,
  COLOR_GHOST_WHITE,
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_MIST_BLUE,
  COLOR_MIST_BLUE_LIGHT,
  COLOR_MOON_PURPLE,
  COLOR_MOON_PURPLE_LIGHT,
  COLOR_MOSS_GREEN,
  COLOR_MOSS_GREEN_LIGHT,
  COLOR_NIGHT_DEEP,
  COLOR_NIGHT_ELEVATED,
  COLOR_NIGHT_MID,
  COLOR_NIGHT_SURFACE,
  COLOR_PARCHMENT_DARK,
  COLOR_PARCHMENT_LIGHT,
} from "@core/tokens";

// The Whispering Wilds art colours (design §5.1, §9.5). Decorative only:
// realm-only entries live here, shared ones come from core/realm/palette.

/** Realm-only entries (design §9.5), exposed on the stage as --art-<name>. */
export const WILDS_PALETTE = {
  "forest-deep": "#0F2A24",
  "teal-muted": "#2F6F6A",
  // Lost Forest Paths: moonlit blue and teal
  "midnight-blue": "#0E1A3A",
  "night-blue": "#1A2E5C",
  "deep-teal": "#0D3A44",
  "moon-steel": "#5B7BA6",
  "icy-cyan": "#8FE6F2",
  // The Firefly Sequence: warm orange and amber
  "deep-burgundy": "#2E0C18",
  "ember-orange": "#E07A2E",
  "warm-umber": "#5A2A14",
  // The Ancient Tree's Riddles: deep emerald and green
  "emerald-deep": "#08301F",
  emerald: "#17714A",
  "lime-muted": "#A7C463",
  "rune-green": "#7DF0A8",
  // Shared forest detail
  "bark-dark": "#140F1C",
  "stone-grey": "#6E6A80",
} as const satisfies RealmPalette;

/** Every colour the Wilds code and art may use (the hex scan's allow-list). */
export const WILDS_COLOURS: ReadonlySet<string> = new Set([
  ...Object.values(WILDS_PALETTE),
  ...Object.values(SHARED_ART_PALETTE),
  COLOR_NIGHT_DEEP,
  COLOR_NIGHT_MID,
  COLOR_NIGHT_SURFACE,
  COLOR_NIGHT_ELEVATED,
  COLOR_MOSS_GREEN,
  COLOR_MOSS_GREEN_LIGHT,
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_MOON_PURPLE,
  COLOR_MOON_PURPLE_LIGHT,
  COLOR_GHOST_WHITE,
  COLOR_PARCHMENT_DARK,
  COLOR_PARCHMENT_LIGHT,
  COLOR_COPPER_RUST,
  COLOR_MIST_BLUE,
  COLOR_MIST_BLUE_LIGHT,
]);

/** Named colours for code-drawn sprites, so components never hold stray hex. */
export const WILDS_INK = {
  forest: WILDS_PALETTE["forest-deep"],
  teal: WILDS_PALETTE["teal-muted"],
  moss: COLOR_MOSS_GREEN,
  mossLight: COLOR_MOSS_GREEN_LIGHT,
  amber: COLOR_LANTERN_AMBER,
  amberLight: COLOR_LANTERN_AMBER_LIGHT,
  rune: COLOR_MOON_PURPLE,
  runeLight: COLOR_MOON_PURPLE_LIGHT,
  moon: SHARED_ART_PALETTE["silver-moon"],
  gold: SHARED_ART_PALETTE["glow-gold"],
  night: COLOR_NIGHT_DEEP,
  nightMid: COLOR_NIGHT_MID,
  surface: COLOR_NIGHT_SURFACE,
  elevated: COLOR_NIGHT_ELEVATED,
  ghost: COLOR_GHOST_WHITE,
  stone: COLOR_PARCHMENT_DARK,
  paper: COLOR_PARCHMENT_LIGHT,
  burgundy: SHARED_ART_PALETTE.burgundy,
  midnight: WILDS_PALETTE["midnight-blue"],
  nightBlue: WILDS_PALETTE["night-blue"],
  deepTeal: WILDS_PALETTE["deep-teal"],
  steel: WILDS_PALETTE["moon-steel"],
  cyan: WILDS_PALETTE["icy-cyan"],
  mist: COLOR_MIST_BLUE,
  mistLight: COLOR_MIST_BLUE_LIGHT,
  deepBurgundy: WILDS_PALETTE["deep-burgundy"],
  ember: WILDS_PALETTE["ember-orange"],
  copper: COLOR_COPPER_RUST,
  umber: WILDS_PALETTE["warm-umber"],
  emeraldDeep: WILDS_PALETTE["emerald-deep"],
  emerald: WILDS_PALETTE.emerald,
  lime: WILDS_PALETTE["lime-muted"],
  runeGreen: WILDS_PALETTE["rune-green"],
  bark: WILDS_PALETTE["bark-dark"],
  rock: WILDS_PALETTE["stone-grey"],
} as const;
