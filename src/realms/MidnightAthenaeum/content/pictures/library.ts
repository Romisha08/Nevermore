import type { ReactElement } from 'react'

import { CREATURES } from './creatures'
import { NATURE } from './nature'
import { THINGS } from './things'

// The Athenaeum's shared picture library (design §6.4–6.6): every word and
// every story page is drawn from these parts, so the art cost stays low.

export const LIBRARY: Readonly<Record<string, () => ReactElement>> = { ...CREATURES, ...NATURE, ...THINGS }

/** Spoken names for pictures whose id is not a plain word. */
const NAMES: Readonly<Record<string, string>> = {
  eggCrack: 'cracking egg',
  houseLit: 'house with lit windows',
  wateringCan: 'watering can',
  smile: 'happy face',
}

export function hasPicture(name: string): boolean {
  return name in LIBRARY
}

export function pictureName(name: string): string {
  return NAMES[name] ?? name
}

/** A word's letters, one per item (the Athenaeum's words are plain capitals). */
export function lettersOf(word: string): string[] {
  return Array.from(word)
}
