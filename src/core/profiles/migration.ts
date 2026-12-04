import { mergeProgress } from '@core/progress/mergeProgress'
import { initialProgressData, useProgressStore } from '@core/progress/progressStore'
import { REALM_IDS } from '@core/types'

import type { ProfileRecord } from './types'
import { LEGACY_PROGRESS_KEY, MAX_PROFILES } from './types'

// Spec 05 design §4. Migration never copies, rewrites or deletes the original
// save: the explorer created in "migrate" mode simply owns `nevermore-progress`.

export type SelectionMode = 'migrate' | 'create' | 'list'

/** The original save's text, or null. */
export function readLegacySave(): string | null {
  try {
    return localStorage.getItem(LEGACY_PROGRESS_KEY)
  } catch {
    return null
  }
}

/** True when a save holds real play, not just `hasSeenOpening` (design §4.1). */
export function hasRealProgress(raw: string | null): boolean {
  if (raw === null) return false
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return false
  }
  const state = typeof parsed === 'object' && parsed !== null ? (parsed as { state?: unknown }).state : undefined
  const p = mergeProgress(state, { ...useProgressStore.getInitialState(), ...initialProgressData() })
  return (
    REALM_IDS.some((id) => {
      const r = p.realms[id]
      const a = p.activity[id]
      return (
        r.visited ||
        r.challengesCompleted.length > 0 ||
        r.unlockedAt !== null ||
        a.discovered.length > 0 ||
        Object.values(a.rounds).some((n) => n > 0) ||
        a.finaleSeen ||
        p.entranceSeen[id]
      )
    }) || p.creations.length > 0
  )
}

/** Which first view the selection screen shows (design §4.2). Safe to run any number of times. */
export function selectionMode(profiles: readonly ProfileRecord[], legacyRaw: string | null): SelectionMode {
  const owned = profiles.some((p) => p.storageKey === LEGACY_PROGRESS_KEY)
  if (!owned && profiles.length < MAX_PROFILES && hasRealProgress(legacyRaw)) return 'migrate'
  if (profiles.length === 0) return 'create'
  return 'list'
}
