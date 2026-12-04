import { HEARTH_INK as I, LANTERN_INK as L } from "../../content/palette";

// One illustrated language for the whole kingdom: the same houses and the same mansion are drawn
// in the hub's dusk colours and, in the entrance, in the four approved night colours. Each set of
// inks names a role, never a hue, so the drawings never hold a colour of their own.

export interface ArtInks {
  /** Wall plaster or render, in light and in shade. */
  wall: string;
  wallShade: string;
  /** Exposed timber framing, door wood. */
  timber: string;
  timberShade: string;
  /** Roof shingles, ridge and shadow under the eaves. */
  roof: string;
  roofShade: string;
  /** Stone foundations, chimneys, steps. */
  stone: string;
  stoneShade: string;
  /** Window frames, sills, carved trim. */
  trim: string;
  /** An unlit window pane. */
  pane: string;
  /** A lit window's light, and its outer glow. */
  lit: string;
  litGlow: string;
  /** Wrought iron (railings, balconies, finials). */
  iron: string;
  /** Ivy and climbing leaves. */
  ivy: string;
  ivyLight: string;
  /** The darkest line work. */
  ink: string;
}

/** The hub at dusk: painted timber, warm plaster and candlelit windows. */
export const DUSK_INKS: ArtInks = {
  wall: I.plaster,
  wallShade: I.plasterShade,
  timber: I.timber,
  timberShade: I.roofShade,
  roof: I.shingle,
  roofShade: I.roofShade,
  stone: I.stone,
  stoneShade: I.stoneDark,
  trim: I.parchmentMid,
  pane: I.duskDeep,
  lit: I.candle,
  litGlow: I.glow,
  iron: I.iron,
  ivy: I.ivy,
  ivyLight: I.leafLight,
  ink: I.ink,
};

/** Far houses at dusk: fewer contrasts, so they sit back in the haze. */
export const FAR_INKS: ArtInks = {
  ...DUSK_INKS,
  wall: I.plasterShade,
  wallShade: I.stoneDark,
  timber: I.roofShade,
  roof: I.roof,
  stone: I.stoneDark,
  trim: I.stone,
  ivy: I.roof,
  ivyLight: I.shingle,
};

/** The mansion on its distant hill: old grey stone, slate roofs, warm windows once awake. */
export const HILL_INKS: ArtInks = {
  ...DUSK_INKS,
  wall: I.stone,
  wallShade: I.stoneDark,
  roof: I.roof,
  trim: I.stoneLight,
  timber: I.roofShade,
};

/** The entrance at night: teal and navy for everything built; light only in emerald and blue. */
export const NIGHT_INKS: ArtInks = {
  wall: L.teal,
  wallShade: L.navy,
  timber: L.navy,
  timberShade: L.navy,
  roof: L.navy,
  roofShade: L.navy,
  stone: L.teal,
  stoneShade: L.navy,
  trim: L.teal,
  pane: L.navy,
  lit: L.blueCore,
  litGlow: L.blueGlow,
  iron: L.navy,
  ivy: L.navy,
  ivyLight: L.teal,
  ink: L.navy,
};
