import { SHARED_ART_PALETTE } from "@core/realm/palette";
import type { RealmPalette } from "@core/realm/types";
import {
  COLOR_INK_BLACK,
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_NIGHT_DEEP,
  COLOR_PARCHMENT_LIGHT,
  COLOR_PARCHMENT_MID,
  COLOR_REALM_HEARTH_ACCENT,
  COLOR_REALM_HEARTH_BLUE,
  COLOR_REALM_HEARTH_EMERALD,
  COLOR_REALM_HEARTH_NAVY,
  COLOR_REALM_HEARTH_PRIMARY,
  COLOR_REALM_HEARTH_TEAL,
} from "@core/tokens";

// The Hollow Hearth art colours (design §5.6 and its §9.5 table). Decorative only: they never
// carry text and never carry meaning. Colours used only by this realm live here (the Crypt,
// Thornveil and Atelier precedent). The four entrance colours are the approved tokens.

/** Realm-only entries, exposed on the stage as --art-<name>. */
export const HEARTH_PALETTE = {
  // Approved in design §9.5 for the Hollow Hearth.
  "dusk-blue": "#3A4E78",
  // The village at dusk: sky, old stone, painted timber, plaster, shingles, iron and ivy.
  "dusk-deep": "#1B2440",
  "stone-dark": "#2B2A35",
  "stone-mid": "#4A4656",
  "stone-light": "#77708A",
  timber: "#4A2E2A",
  "timber-light": "#6E4638",
  roof: "#2A1F33",
  "roof-shade": "#1E1626",
  shingle: "#3A2C44",
  plaster: "#8C7A6B",
  "plaster-warm": "#A08C78",
  "plaster-shade": "#6B5C55",
  water: "#2E4A66",
  "water-light": "#5E86A8",
  leaf: "#3F5B45",
  "leaf-light": "#5E7D5C",
  ivy: "#2F4A3A",
  iron: "#22202B",
  // The villagers: mixed skin tones, hair and clothes.
  "skin-light": "#E8B892",
  "skin-mid": "#B97F57",
  "skin-deep": "#7A4E33",
  "hair-dark": "#2B1D18",
  "hair-grey": "#A9A3A8",
  "hair-copper": "#9A4A2A",
  "coat-grey": "#6B6F7A",
  // Entrance tints: lighter tints of the two approved lantern hues, within 2° of their hue, so a
  // glow reads as light and not as a flat disc. The "hot" tints are the brightest cores; never white.
  "emerald-glow": "#29BD90",
  "emerald-core": "#5FDDB7",
  "emerald-hot": "#A3EBD5",
  "blue-glow": "#3C91CD",
  "blue-core": "#7DB5DE",
  "blue-hot": "#AED1EA",
} as const satisfies RealmPalette;

/** Every colour the Hollow Hearth code may use (the hex scan's allow-list). */
export const HEARTH_COLOURS: ReadonlySet<string> = new Set([
  ...Object.values(HEARTH_PALETTE),
  ...Object.values(SHARED_ART_PALETTE),
]);

const P = HEARTH_PALETTE;
const S = SHARED_ART_PALETTE;

/** Named colours for the hub and the activities, so components never hold stray hex. */
export const HEARTH_INK = {
  night: COLOR_NIGHT_DEEP,
  ink: COLOR_INK_BLACK,
  rose: COLOR_REALM_HEARTH_PRIMARY,
  amber: COLOR_LANTERN_AMBER,
  amberLight: COLOR_LANTERN_AMBER_LIGHT,
  candle: COLOR_REALM_HEARTH_ACCENT,
  parchment: COLOR_PARCHMENT_LIGHT,
  parchmentMid: COLOR_PARCHMENT_MID,
  glow: S["glow-gold"],
  moon: S["silver-moon"],
  burgundy: S.burgundy,
  dustyRose: S["dusty-rose"],
  violet: S["smoky-violet"],
  dusk: P["dusk-blue"],
  duskDeep: P["dusk-deep"],
  stoneDark: P["stone-dark"],
  stone: P["stone-mid"],
  stoneLight: P["stone-light"],
  timber: P.timber,
  timberLight: P["timber-light"],
  roof: P.roof,
  roofShade: P["roof-shade"],
  shingle: P.shingle,
  plaster: P.plaster,
  plasterWarm: P["plaster-warm"],
  plasterShade: P["plaster-shade"],
  water: P.water,
  waterLight: P["water-light"],
  leaf: P.leaf,
  leafLight: P["leaf-light"],
  ivy: P.ivy,
  iron: P.iron,
  skinLight: P["skin-light"],
  skinMid: P["skin-mid"],
  skinDeep: P["skin-deep"],
  hairDark: P["hair-dark"],
  hairGrey: P["hair-grey"],
  hairCopper: P["hair-copper"],
  coatGrey: P["coat-grey"],
} as const;

/**
 * The entrance's only colours (entrance spec §3): emerald and blue are lantern illumination, teal
 * and navy are environmental. No purple, yellow, gold or amber appears in any entrance light.
 */
export const LANTERN_INK = {
  emerald: COLOR_REALM_HEARTH_EMERALD,
  blue: COLOR_REALM_HEARTH_BLUE,
  teal: COLOR_REALM_HEARTH_TEAL,
  navy: COLOR_REALM_HEARTH_NAVY,
  emeraldGlow: P["emerald-glow"],
  emeraldCore: P["emerald-core"],
  emeraldHot: P["emerald-hot"],
  blueGlow: P["blue-glow"],
  blueCore: P["blue-core"],
  blueHot: P["blue-hot"],
} as const;

export type LanternHue = "emerald" | "blue";

/** A lantern's colours: its light, its glow tint, its core tint and its brightest centre. */
export function lanternColours(hue: LanternHue): {
  light: string;
  glow: string;
  core: string;
  hot: string;
} {
  return hue === "emerald"
    ? {
        light: LANTERN_INK.emerald,
        glow: LANTERN_INK.emeraldGlow,
        core: LANTERN_INK.emeraldCore,
        hot: LANTERN_INK.emeraldHot,
      }
    : {
        light: LANTERN_INK.blue,
        glow: LANTERN_INK.blueGlow,
        core: LANTERN_INK.blueCore,
        hot: LANTERN_INK.blueHot,
      };
}
