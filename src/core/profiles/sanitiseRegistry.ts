import { isLanternId } from './lanterns'
import { checkName, normaliseName } from './names'
import type { ProfileRecord } from './types'
import { LEGACY_PROGRESS_KEY, MAX_PROFILES, profileProgressKey } from './types'

// REQ-P07-07: whatever is stored, the result is a valid list. Good records
// are kept, damaged ones and duplicates are dropped, and no storage key is
// ever removed here.

const ID = /^[A-Za-z0-9-]{1,64}$/

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value))
}

function record(value: unknown): ProfileRecord | null {
  if (!isObject(value)) return null
  const { id, name, lantern, storageKey, createdAt, lastPlayedAt } = value
  if (typeof id !== 'string' || !ID.test(id)) return null
  if (typeof name !== 'string' || normaliseName(name) !== name || checkName(name, []) !== 'ok') return null
  if (!isLanternId(lantern)) return null
  if (storageKey !== LEGACY_PROGRESS_KEY && storageKey !== profileProgressKey(id)) return null
  if (!isDate(createdAt)) return null
  return { id, name, lantern, storageKey, createdAt, lastPlayedAt: isDate(lastPlayedAt) ? lastPlayedAt : createdAt }
}

/** Sanitises the persisted registry state (`{ profiles: [...] }`). */
export function sanitiseRegistry(persisted: unknown): ProfileRecord[] {
  const raw = isObject(persisted) && Array.isArray(persisted.profiles) ? persisted.profiles : []
  const parsed = raw.map(record).filter((r): r is ProfileRecord => r !== null)
  // Stable sort: ties keep their stored order.
  parsed.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
  const ids = new Set<string>()
  const names = new Set<string>()
  const lanterns = new Set<string>()
  const keys = new Set<string>()
  const out: ProfileRecord[] = []
  for (const r of parsed) {
    const lower = r.name.toLocaleLowerCase()
    if (ids.has(r.id) || names.has(lower) || lanterns.has(r.lantern) || keys.has(r.storageKey)) continue
    if (out.length >= MAX_PROFILES) break
    ids.add(r.id)
    names.add(lower)
    lanterns.add(r.lantern)
    keys.add(r.storageKey)
    out.push(r)
  }
  return out
}
