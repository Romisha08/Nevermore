import { SHARED_ART_PALETTE } from "@core/realm/palette";
import type { RealmPalette } from "@core/realm/types";
import {
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_NIGHT_DEEP,
  COLOR_REALM_ATELIER_PRIMARY,
} from "@core/tokens";

// The Peculiar Atelier art colours (design §5.5 and its §9.5 palette table). Decorative only:
// they never carry text or meaning. The PA1 entrance (design §5.5.1) uses only the five
// approved colours, smoky-violet, copper-light, dusty-rose, paper-cream and lantern-amber,
// on pure black. The hub uses the same five as its key colours, with a few realm-only
// decoration shades (night sky, painted wood, copper shadow, glass, grey canvas) under the
// 3.13 rule, as the Crypt and Thornveil do.

/** Realm-only entries, exposed on the stage as --art-<name>. */
export const ATELIER_PALETTE = {
  // Approved in design §9.5 for the Atelier.
  "copper-light": "#E08A5A",
  "paper-cream": "#F3E9D0",
  // The entrance starts on absolute black (PA1).
  void: "#000000",
  // The hub: a dusky invention district at night (design §5.5).
  "night-plum": "#1E0D2A",
  "violet-deep": "#2B2348",
  "violet-dusk": "#6A5A94",
  "stone-violet": "#3A3157",
  "copper-dark": "#A35F3A",
  "wood-dark": "#4A2E22",
  wood: "#7A4A32",
  "wood-light": "#A06C48",
  glass: "#B8B0DA",
  "canvas-grey": "#8C8798",
  "canvas-grey-dark": "#5E5A6B",
  plum: "#6E3A78",
  skin: "#E2B79E",
} as const satisfies RealmPalette;

/** Every colour the Atelier code may use (the hex scan's allow-list). */
export const ATELIER_COLOURS: ReadonlySet<string> = new Set([
  ...Object.values(ATELIER_PALETTE),
  ...Object.values(SHARED_ART_PALETTE),
]);

const P = ATELIER_PALETTE;
const S = SHARED_ART_PALETTE;

/** The entrance's named colours: the five approved Atelier colours and the black void, nothing else. */
export const ATELIER_INK = {
  void: P.void,
  violet: S["smoky-violet"],
  copper: P["copper-light"],
  rose: S["dusty-rose"],
  cream: P["paper-cream"],
  amber: COLOR_LANTERN_AMBER,
} as const;

/** The colours the entrance may draw with (PA1 palette test). */
export const ENTRANCE_COLOURS: readonly string[] = Object.values(ATELIER_INK);

/** Named colours for the hub, the keeper, the boards and the finale, so components never hold stray hex. */
export const HUB_INK = {
  ...ATELIER_INK,
  night: COLOR_NIGHT_DEEP,
  plumNight: P["night-plum"],
  violetDeep: P["violet-deep"],
  dusk: P["violet-dusk"],
  stone: P["stone-violet"],
  copperDark: P["copper-dark"],
  woodDark: P["wood-dark"],
  wood: P.wood,
  woodLight: P["wood-light"],
  glass: P.glass,
  grey: P["canvas-grey"],
  greyDark: P["canvas-grey-dark"],
  plum: P.plum,
  purple: COLOR_REALM_ATELIER_PRIMARY,
  skin: P.skin,
  amberLight: COLOR_LANTERN_AMBER_LIGHT,
  moon: S["silver-moon"],
  glow: S["glow-gold"],
} as const;
