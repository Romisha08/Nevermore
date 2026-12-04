import type { RealmId } from '@core/types/realm'

import { isActivityOf } from './activityIds'
import type { RestorationLevel } from './types'

// Restoration (design §4.4, §9.2). The world state comes only from which of
// the realm's own activities are completed. Ids from other realms or older
// saves are ignored.

export function realmCompleted(realmId: RealmId, challengesCompleted: readonly string[]): Set<string> {
  return new Set(challengesCompleted.filter((id) => isActivityOf(realmId, id)))
}

export function levelOf(completed: ReadonlySet<string>): RestorationLevel {
  return Math.min(3, completed.size) as RestorationLevel
}

/** The finale wakes the world once, when a second activity is first completed (D2). */
export const FINALE_AT = 2

export function shouldPlayFinale(
  before: ReadonlySet<string>,
  after: ReadonlySet<string>,
  finaleSeen: boolean,
): boolean {
  return !finaleSeen && before.size < FINALE_AT && after.size >= FINALE_AT
}
