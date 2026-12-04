import type { DetailLevel, RestorationLevel } from '@core/realm/types'

/** What the garden shows, from progress only (design §5.4 restoration table, REQ-R05-05). */
export interface ThornveilWorld {
  /** `grow-the-moonflower` done: the seed chamber glows and the roots light up. */
  vaultAwake: boolean
  /** `perfect-habitat` done: creatures live at the pond (a frog, small fish). */
  pondAlive: boolean
  /** `shadow-experiment` done: the laboratory lamp is lit and casts a slow shadow on the glass. */
  labLit: boolean
  /** Level 2 and up: the glasshouse glows and the garden stands up. */
  awake: boolean
  /** Level 3: turquoise fireflies rise from the pond and the fog clears. */
  radiant: boolean
}

export function thornveilWorld(completed: ReadonlySet<string>, level: RestorationLevel): ThornveilWorld {
  return {
    vaultAwake: completed.has('grow-the-moonflower'),
    pondAlive: completed.has('perfect-habitat'),
    labLit: completed.has('shadow-experiment'),
    awake: level >= 2,
    radiant: level === 3,
  }
}

/** How much may move (design §5.4: about 28 animated; lite 3 motes and 1 butterfly). */
export interface MotionBudget {
  /** Any ambient loop at all (false under Still scene). */
  any: boolean
  /** Full detail: fog, sways and the second butterfly. */
  full: boolean
  motes: number
  butterflies: number
  fireflies: number
}

export function motionBudget(detail: DetailLevel, still: boolean): MotionBudget {
  if (still) return { any: false, full: false, motes: 0, butterflies: 0, fireflies: 0 }
  if (detail === 'lite') return { any: true, full: false, motes: 3, butterflies: 1, fireflies: 3 }
  return { any: true, full: true, motes: 8, butterflies: 3, fireflies: 8 }
}
