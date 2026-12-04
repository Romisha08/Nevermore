import {
  COLOR_MIST_BLUE_LIGHT,
  COLOR_MOON_PURPLE,
  COLOR_MOON_PURPLE_LIGHT,
  COLOR_NIGHT_DEEP,
  COLOR_NIGHT_MID,
} from '@core/tokens'

import { MOON_WORLD } from '../atlasLayout'

// ═══════════════════════════════════════════════════════════════════════════
// The sea's colours (design §1.3.1, §3.2). One source for the WebGL shader and
// the CSS sea, so the two are recognisably the same place. Token colours only.
// ═══════════════════════════════════════════════════════════════════════════

export const SEA_PALETTE = {
  deep: COLOR_NIGHT_DEEP,
  mid: COLOR_NIGHT_MID,
  purple: COLOR_MOON_PURPLE,
  purpleLight: COLOR_MOON_PURPLE_LIGHT,
  mistLight: COLOR_MIST_BLUE_LIGHT,
} as const

export type SeaColour = keyof typeof SEA_PALETTE

/** Glint and tint caps (design §1.3.1): the sea never brightens past these. */
export const SEA_LIMITS = {
  /** Swell highlights take at most this much moon-purple. */
  purpleTint: 0.1,
  /** Moon-path ripples take at most this much moon-purple-light. */
  glintPurpleLight: 0.18,
  /** ...and at most this much mist-blue-light. */
  glintMistLight: 0.1,
  /** The fastest pattern speed, in world units per second. */
  maxSpeed: 11,
} as const

/** Where the moon sits in world units (upper right, off the map). */
export const SEA_MOON = MOON_WORLD

/** A #RRGGBB token as 0–1 floats, for shader uniforms. */
export function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** A #RRGGBB token with transparency, for CSS gradients. */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = toRgb(hex).map((c) => Math.round(c * 255))
  return `rgb(${r} ${g} ${b} / ${alpha})`
}
