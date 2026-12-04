import type { CSSProperties } from 'react'

import { ATH_INK as I } from '../content/palette'

// Each activity board has its own room and colours: the candlelit lectern
// alcove (amber and burgundy), the moonlit glass gallery (teal and silver) and
// the story dais (plum and rose). athenaeum.css reads them as --ath-*.
// Text on every panel stays parchment-light on a dark fill (WCAG 1.4.3).

export type BoardTheme = 'alcove' | 'gallery' | 'dais'

/** A colour with an alpha channel, as #RRGGBBAA. */
const a = (hex: string, alpha: number) =>
  `${hex}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0')}`

const THEMES: Record<BoardTheme, Record<string, string>> = {
  alcove: {
    'panel-top': a(I.burgundy, 0.92),
    panel: a(I.woodDark, 0.95),
    edge: I.gold,
    'edge-soft': a(I.amberLight, 0.16),
    shadow: a(I.night, 0.8),
    inner: a(I.honey, 0.1),
    slot: I.woodDark,
    'slot-top': I.wood,
    'slot-edge': I.gold,
    accent: I.amberLight,
    glow: a(I.amberLight, 0.5),
    piece: I.wood,
    'piece-top': I.woodLight,
    'piece-edge': I.honey,
  },
  gallery: {
    'panel-top': a(I.teal, 0.92),
    panel: a(I.tealDeep, 0.95),
    edge: I.seaGlass,
    'edge-soft': a(I.seaGlass, 0.14),
    shadow: a(I.night, 0.8),
    inner: a(I.moon, 0.08),
    slot: I.tealDeep,
    'slot-top': I.teal,
    'slot-edge': I.mist,
    accent: I.seaGlass,
    glow: a(I.seaGlass, 0.45),
    piece: I.tealDeep,
    'piece-top': I.teal,
    'piece-edge': I.moon,
  },
  dais: {
    'panel-top': a(I.velvet, 0.92),
    panel: a(I.plum, 0.95),
    edge: I.rose,
    'edge-soft': a(I.rose, 0.14),
    shadow: a(I.night, 0.8),
    inner: a(I.violetLight, 0.08),
    slot: I.plum,
    'slot-top': I.velvet,
    'slot-edge': I.dustyRose,
    accent: I.rose,
    glow: a(I.rose, 0.45),
    piece: I.plum,
    'piece-top': I.velvet,
    'piece-edge': I.violetLight,
  },
}

/** The CSS variables for a board's root element. */
export function boardStyle(theme: BoardTheme): CSSProperties {
  return Object.fromEntries(Object.entries(THEMES[theme]).map(([k, v]) => [`--ath-${k}`, v]))
}

/** Shared classes for a board panel (padding and layout; colours come from the theme). */
export const BOARD_PANEL = 'flex w-full flex-col items-center gap-space-4 px-space-5 py-space-5'
