import { SHARED_ART_PALETTE } from "@core/realm/palette";
import type { RealmPalette } from "@core/realm/types";
import {
  COLOR_GHOST_WHITE,
  COLOR_INK_BLACK,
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
  COLOR_PARCHMENT_MID,
  COLOR_COPPER_RUST,
} from "@core/tokens";

// The Midnight Athenaeum art colours (design §5.2, §9.5). Decorative only:
// text always sits on a dark panel in parchment-light (WCAG 1.4.3).

/** Realm-only entries, exposed on the stage as --art-<name>. */
export const ATH_PALETTE = {
  "plum-deep": "#2A1636",
  "antique-gold": "#C99A3B",
  // The hub: dark wood and old glass
  "wood-dark": "#24140F",
  "wood-mid": "#4A2A1C",
  "wood-light": "#7A4A2C",
  "glass-dull": "#5A5275",
  // Letter Hunt: the candlelit lectern alcove (warm amber and burgundy)
  "ember-red": "#7A2232",
  "candle-honey": "#E9B35A",
  // Words Come Alive: the moonlit glass gallery (cool teal and silver)
  "gallery-teal": "#0F3B45",
  "gallery-deep": "#08222B",
  "sea-glass": "#7FD6CF",
  // Broken Storybook: the story dais (plum, violet and rose)
  "velvet-plum": "#4A1F57",
  "rose-glow": "#F2A7C0",
  // The circular library (visual direction update): teal stone and the sigil
  "sigil-turquoise": "#4FE8D6",
  "stone-shadow": "#0B1C20",
  "stone-teal": "#1F3B3F",
  "stone-light": "#4E6B68",
  // The three activity books
  ivory: "#F2E6C8",
  "rose-gold": "#D9A08B",
} as const satisfies RealmPalette;

/** Every colour the Athenaeum code may use (the hex scan's allow-list). */
export const ATH_COLOURS: ReadonlySet<string> = new Set([
  ...Object.values(ATH_PALETTE),
  ...Object.values(SHARED_ART_PALETTE),
]);

const P = ATH_PALETTE;
const S = SHARED_ART_PALETTE;

/** Named colours for code-drawn art, so components never hold stray hex. */
export const ATH_INK = {
  plum: P["plum-deep"],
  gold: P["antique-gold"],
  woodDark: P["wood-dark"],
  wood: P["wood-mid"],
  woodLight: P["wood-light"],
  glassDull: P["glass-dull"],
  ember: P["ember-red"],
  honey: P["candle-honey"],
  teal: P["gallery-teal"],
  tealDeep: P["gallery-deep"],
  seaGlass: P["sea-glass"],
  velvet: P["velvet-plum"],
  rose: P["rose-glow"],
  sigil: P["sigil-turquoise"],
  stoneShadow: P["stone-shadow"],
  stone: P["stone-teal"],
  stoneLight: P["stone-light"],
  ivory: P.ivory,
  roseGold: P["rose-gold"],
  burgundy: S.burgundy,
  dustyRose: S["dusty-rose"],
  smoky: S["smoky-violet"],
  moon: S["silver-moon"],
  glow: S["glow-gold"],
  night: COLOR_NIGHT_DEEP,
  nightMid: COLOR_NIGHT_MID,
  surface: COLOR_NIGHT_SURFACE,
  elevated: COLOR_NIGHT_ELEVATED,
  paper: COLOR_PARCHMENT_LIGHT,
  paperMid: COLOR_PARCHMENT_MID,
  paperDark: COLOR_PARCHMENT_DARK,
  amber: COLOR_LANTERN_AMBER,
  amberLight: COLOR_LANTERN_AMBER_LIGHT,
  violet: COLOR_MOON_PURPLE,
  violetLight: COLOR_MOON_PURPLE_LIGHT,
  mist: COLOR_MIST_BLUE,
  mistLight: COLOR_MIST_BLUE_LIGHT,
  moss: COLOR_MOSS_GREEN,
  mossLight: COLOR_MOSS_GREEN_LIGHT,
  copper: COLOR_COPPER_RUST,
  ghost: COLOR_GHOST_WHITE,
  ink: COLOR_INK_BLACK,
} as const;
