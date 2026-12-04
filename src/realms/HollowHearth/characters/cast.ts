import { HEARTH_INK as I } from '../content/palette'

// The Hollow Hearth villagers (design §7.6, provisional names D7). Mixed ages, mixed genders and
// varied looks; every feeling is shared among them, so no one is tied to one emotion.

export const VILLAGER_IDS = ['tobias', 'mabel', 'wren', 'ferris', 'hester'] as const
export type VillagerId = (typeof VILLAGER_IDS)[number]

export interface Villager {
  id: VillagerId
  name: string
  /** Who they are, in a few words. */
  role: string
  age: 'child' | 'adult' | 'elder'
  /** Height relative to an adult. */
  height: number
  skin: string
  hair: string
  coat: string
  trim: string
  /** A small habit of posture, in degrees of lean at rest. */
  restLean: number
}

export const CAST: Readonly<Record<VillagerId, Villager>> = {
  tobias: { id: 'tobias', name: 'Tobias', role: 'the calm lamplighter', age: 'adult', height: 1, skin: I.skinMid, hair: I.hairDark, coat: I.coatGrey, trim: I.parchmentMid, restLean: 0 },
  mabel: { id: 'mabel', name: 'Mabel', role: 'the warm, steady baker', age: 'adult', height: 0.95, skin: I.skinDeep, hair: I.hairDark, coat: I.rose, trim: I.parchment, restLean: 2 },
  wren: { id: 'wren', name: 'Wren', role: 'a thoughtful, shy child', age: 'child', height: 0.62, skin: I.skinLight, hair: I.hairCopper, coat: I.dusk, trim: I.moon, restLean: -2 },
  ferris: { id: 'ferris', name: 'Ferris', role: 'an energetic child', age: 'child', height: 0.66, skin: I.skinMid, hair: I.hairDark, coat: I.burgundy, trim: I.candle, restLean: 3 },
  hester: { id: 'hester', name: 'Dame Hester', role: 'the gentle keeper of the mansion', age: 'elder', height: 0.9, skin: I.skinLight, hair: I.hairGrey, coat: I.violet, trim: I.dustyRose, restLean: -1 },
}

export function nameOf(id: VillagerId): string {
  return CAST[id].name
}
