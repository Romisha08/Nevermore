import {
  COLOR_COPPER_RUST,
  COLOR_GHOST_WHITE,
  COLOR_LANTERN_AMBER,
  COLOR_MIST_BLUE,
  COLOR_MOON_PURPLE,
  COLOR_MOSS_GREEN_LIGHT,
} from '@core/tokens'

import type { LanternId } from './types'

export interface Lantern {
  id: LanternId
  /** What is drawn inside the lantern's glass */
  emblem: string
  /** Glass colour, a palette token (REQ-P04-01) */
  colour: string
  /** Accessible name: colour and emblem (REQ-P04-03) */
  label: string
}

/** The six lanterns (design §7). They differ by emblem shape as well as colour (WCAG 1.4.1). */
export const LANTERNS: readonly Lantern[] = [
  { id: 'moon', emblem: 'crescent moon', colour: COLOR_MOON_PURPLE, label: 'Purple moon lantern' },
  { id: 'star', emblem: 'star', colour: COLOR_LANTERN_AMBER, label: 'Gold star lantern' },
  { id: 'drop', emblem: 'raindrop', colour: COLOR_MIST_BLUE, label: 'Blue raindrop lantern' },
  { id: 'leaf', emblem: 'leaf', colour: COLOR_MOSS_GREEN_LIGHT, label: 'Green leaf lantern' },
  { id: 'key', emblem: 'old key', colour: COLOR_COPPER_RUST, label: 'Copper key lantern' },
  { id: 'feather', emblem: 'feather', colour: COLOR_GHOST_WHITE, label: 'White feather lantern' },
]

export const LANTERN_IDS: readonly LanternId[] = LANTERNS.map((l) => l.id)

export function isLanternId(value: unknown): value is LanternId {
  return typeof value === 'string' && (LANTERN_IDS as readonly string[]).includes(value)
}

export function lanternFor(id: LanternId): Lantern {
  // LANTERNS lists every LanternId, so the lookup always succeeds.
  return LANTERNS.find((l) => l.id === id) ?? LANTERNS[0]
}

/** "Ada, purple moon lantern" (REQ-P04-04). */
export function explorerAccessibleName(name: string, lantern: LanternId): string {
  return `${name}, ${lanternFor(lantern).label.toLowerCase()}`
}
