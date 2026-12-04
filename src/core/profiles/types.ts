// Spec 05 — local explorer profiles (design §2.2).

export type LanternId = 'moon' | 'star' | 'drop' | 'leaf' | 'key' | 'feather'

export interface ProfileRecord {
  /** Random id, letters, digits and hyphens only */
  id: string
  /** Normalised name or nickname, 1–20 characters (REQ-P03-02) */
  name: string
  /** Unique on the device (REQ-P04-02) */
  lantern: LanternId
  /** `nevermore-progress` or `nevermore-progress:<id>` (REQ-P07-02) */
  storageKey: string
  /** ISO 8601 */
  createdAt: string
  /** ISO 8601 */
  lastPlayedAt: string
}

/** At most this many explorers on one device (REQ-P05). */
export const MAX_PROFILES = 5

/** The original single save. Its owner keeps it, so the save is never copied (design §2.1). */
export const LEGACY_PROGRESS_KEY = 'nevermore-progress'

/** The explorer registry (REQ-P07-01). */
export const PROFILES_KEY = 'nevermore-profiles'

/** sessionStorage: the explorer chosen in this browser session (REQ-P07-06). */
export const SESSION_PROFILE_KEY = 'nevermore-active-profile'

/** Suffix for an unreadable save kept aside before it can be overwritten (design §3.3). */
export const UNREADABLE_SUFFIX = ':unreadable'

export function profileProgressKey(id: string): string {
  return `${LEGACY_PROGRESS_KEY}:${id}`
}

export type CreateProfileResult =
  | { ok: true; profile: ProfileRecord }
  | { ok: false; reason: 'full' | 'name' | 'name-taken' | 'lantern-taken' }
