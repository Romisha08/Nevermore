import type { DetailLevel, RestorationLevel } from '@core/realm/types'

/** What the village shows, from progress only (design §5.6 restoration table, REQ-R05-05). */
export interface HearthWorld {
  /** `what-are-they-feeling` done: the bakery lights up and Mabel waves from its open door. */
  bakeryLit: boolean
  /** `walk-in-their-shoes` done: the two houses in the square light, and neighbours share the bench. */
  housesLit: boolean
  /** `kindness-choice` done: the fountain flows and a string of lanterns lights along the street. */
  fountainFlowing: boolean
  /** Level 2 and up: the village has reconnected; the mansion windows glow; the square is warm. */
  awake: boolean
  /** Level 3: floating lanterns rise from the square into the sky. */
  radiant: boolean
}

export function hearthWorld(completed: ReadonlySet<string>, level: RestorationLevel): HearthWorld {
  return {
    bakeryLit: completed.has('what-are-they-feeling'),
    housesLit: completed.has('walk-in-their-shoes'),
    fountainFlowing: completed.has('kindness-choice'),
    awake: level >= 2,
    radiant: level === 3,
  }
}

/** How much may move (design §5.6: about 32 animated; lite 3 window glows, the fire, 1 villager). */
export interface MotionBudget {
  any: boolean
  full: boolean
  breathingWindows: number
  smoke: number
  motes: number
  floatingLanterns: number
  walkers: number
}

export function motionBudget(detail: DetailLevel, still: boolean): MotionBudget {
  if (still) return { any: false, full: false, breathingWindows: 0, smoke: 0, motes: 0, floatingLanterns: 0, walkers: 0 }
  if (detail === 'lite') return { any: true, full: false, breathingWindows: 3, smoke: 0, motes: 0, floatingLanterns: 0, walkers: 1 }
  return { any: true, full: true, breathingWindows: 6, smoke: 3, motes: 6, floatingLanterns: 4, walkers: 3 }
}
