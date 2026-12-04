import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { isLanternId } from './lanterns'
import { checkName, normaliseName } from './names'
import { createRegistryStorage } from './safeStorage'
import { sanitiseRegistry } from './sanitiseRegistry'
import type { CreateProfileResult, LanternId, ProfileRecord } from './types'
import { LEGACY_PROGRESS_KEY, MAX_PROFILES, PROFILES_KEY, profileProgressKey } from './types'

export interface ProfileStoreState {
  /** Ordered by creation (REQ-P02-03) */
  profiles: ProfileRecord[]
  /** Creates an explorer, or says why not. Never throws (REQ-P05-03). */
  createProfile: (name: string, lantern: LanternId) => CreateProfileResult
  /** Removes the record only. Use `removeExplorer` to also erase the progress. */
  removeRecord: (id: string) => boolean
  /** Records that the explorer has just been chosen */
  touchProfile: (id: string) => void
}

/** The first explorer without the original save takes it; everyone else gets their own key (design §2.3). */
export function storageKeyFor(id: string, profiles: readonly ProfileRecord[]): string {
  return profiles.some((p) => p.storageKey === LEGACY_PROGRESS_KEY) ? profileProgressKey(id) : LEGACY_PROGRESS_KEY
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
}

export const useProfileStore = create<ProfileStoreState>()(
  persist(
    (set, get) => ({
      profiles: [],
      createProfile: (rawName, lantern) => {
        const { profiles } = get()
        if (profiles.length >= MAX_PROFILES) return { ok: false, reason: 'full' }
        const check = checkName(rawName, profiles.map((p) => p.name))
        if (check === 'taken') return { ok: false, reason: 'name-taken' }
        if (check !== 'ok') return { ok: false, reason: 'name' }
        if (!isLanternId(lantern) || profiles.some((p) => p.lantern === lantern)) return { ok: false, reason: 'lantern-taken' }
        const id = newId()
        const now = new Date().toISOString()
        const profile: ProfileRecord = {
          id,
          name: normaliseName(rawName),
          lantern,
          storageKey: storageKeyFor(id, profiles),
          createdAt: now,
          lastPlayedAt: now,
        }
        set({ profiles: [...profiles, profile] })
        return { ok: true, profile }
      },
      removeRecord: (id) => {
        const { profiles } = get()
        if (!profiles.some((p) => p.id === id)) return false
        set({ profiles: profiles.filter((p) => p.id !== id) })
        return true
      },
      touchProfile: (id) => {
        const now = new Date().toISOString()
        set((s) => ({ profiles: s.profiles.map((p) => (p.id === id ? { ...p, lastPlayedAt: now } : p)) }))
      },
    }),
    {
      name: PROFILES_KEY,
      version: 1,
      storage: createRegistryStorage(() => localStorage),
      partialize: (s) => ({ profiles: s.profiles }),
      merge: (persisted, current) => ({ ...current, profiles: sanitiseRegistry(persisted) }),
    },
  ),
)
