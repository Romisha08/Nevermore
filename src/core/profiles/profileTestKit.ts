// Test-only helpers for Spec 05 (imported by *.test.ts(x) files only).
import { initialProgressData, useProgressStore } from '@core/progress/progressStore'

import { resetProfileSessionForTests } from './activeProfile'
import { useProfileStore } from './profileStore'
import type { CreateProfileResult, LanternId, ProfileRecord } from './types'

/** An empty device: no explorers, no saves, store bound to the original key with defaults in memory. */
export async function freshDevice(): Promise<void> {
  await resetProfileSessionForTests()
  useProfileStore.setState({ profiles: [] })
  useProgressStore.setState(initialProgressData())
  localStorage.clear()
  sessionStorage.clear()
}

/** Writes a save exactly as Zustand `persist` stores it. */
export function writeSave(key: string, state: unknown, version = 0): void {
  localStorage.setItem(key, JSON.stringify({ state, version }))
}

export function readSaveState(key: string): Record<string, unknown> | null {
  const raw = localStorage.getItem(key)
  if (raw === null) return null
  return (JSON.parse(raw) as { state: Record<string, unknown> }).state
}

/** Creates an explorer and fails loudly if that is refused. */
export function mustCreate(name: string, lantern: LanternId): ProfileRecord {
  const result: CreateProfileResult = useProfileStore.getState().createProfile(name, lantern)
  if (!result.ok) throw new Error(`createProfile refused: ${result.reason}`)
  return result.profile
}

/** The saved fields of the progress store right now. */
export function savedFields(): Record<string, unknown> {
  const { realms, hasSeenOpening, activity, creations, entranceSeen } = useProgressStore.getState()
  return JSON.parse(JSON.stringify({ realms, hasSeenOpening, activity, creations, entranceSeen })) as Record<string, unknown>
}
