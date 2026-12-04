import { useCallback, useSyncExternalStore } from 'react'
import { useReducedMotion } from 'framer-motion'

import { getDetailLevel, subscribeDetail } from '../performance'
import type { DetailLevel } from '../types'

import { usePageVisible } from './usePageVisible'

// ═══════════════════════════════════════════════════════════════════════════
// How much a realm moves (design §2.3, REQ-R02-09, A5).
// - `still`: the Still scene toggle. User-controlled and session-scoped (kept
//   in memory, never stored). Until the child chooses, it follows
//   prefers-reduced-motion. Still stops non-essential continuous motion; it
//   never disables interaction or meaningful feedback.
// - `detail`: full or lite, from the shared Atlas detail level (one session
//   state, through the adapter).
// - `paused`: the tab is hidden.
// ═══════════════════════════════════════════════════════════════════════════

let stillChoice: boolean | null = null
const listeners = new Set<() => void>()

function subscribeStill(onChange: () => void): () => void {
  listeners.add(onChange)
  return () => {
    listeners.delete(onChange)
  }
}

const readStill = () => stillChoice

export function setStillScene(still: boolean): void {
  stillChoice = still
  for (const l of listeners) l()
}

/** For tests only: forget the child's choice. */
export function resetStillSceneForTests(): void {
  stillChoice = null
  listeners.clear()
}

export interface RealmMotion {
  still: boolean
  /** True when the system asks for reduced motion. */
  reduced: boolean
  detail: DetailLevel
  lite: boolean
  paused: boolean
  toggleStill: () => void
}

export function useRealmMotion(): RealmMotion {
  const reduced = useReducedMotion() ?? false
  const choice = useSyncExternalStore(subscribeStill, readStill, readStill)
  const detail = useSyncExternalStore(subscribeDetail, getDetailLevel, getDetailLevel)
  const visible = usePageVisible()
  const still = choice ?? reduced
  const toggleStill = useCallback(() => {
    setStillScene(!(stillChoice ?? reduced))
  }, [reduced])
  return { still, reduced, detail, lite: detail === 'lite', paused: !visible, toggleStill }
}
