import { useMemo } from 'react'

import { useProgressStore } from '@core/progress/progressStore'
import type { RealmId } from '@core/types/realm'

import { levelOf, realmCompleted } from '../restoration'
import type { RestorationLevel } from '../types'

export interface RealmProgressView {
  /** The realm's own completed activity ids. */
  completed: ReadonlySet<string>
  level: RestorationLevel
  discovered: readonly string[]
  finaleSeen: boolean
  rounds: Readonly<Record<string, number>>
}

/**
 * A realm's progress, read from the one progress store (REQ-R05-01) with
 * individual selectors. Writes go through the store's own actions.
 */
export function useRealmProgress(realmId: RealmId): RealmProgressView {
  const challenges = useProgressStore((s) => s.realms[realmId].challengesCompleted)
  const activity = useProgressStore((s) => s.activity[realmId])
  const completed = useMemo(() => realmCompleted(realmId, challenges), [realmId, challenges])
  return {
    completed,
    level: levelOf(completed),
    discovered: activity.discovered,
    finaleSeen: activity.finaleSeen,
    rounds: activity.rounds,
  }
}
