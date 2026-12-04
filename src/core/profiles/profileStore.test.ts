import { beforeEach, describe, expect, it, vi } from 'vitest'

import { freshDevice, mustCreate } from './profileTestKit'
import { useProfileStore } from './profileStore'
import { sanitiseRegistry } from './sanitiseRegistry'
import type { ProfileRecord } from './types'
import { LEGACY_PROGRESS_KEY, MAX_PROFILES, PROFILES_KEY, profileProgressKey } from './types'

const good = (over: Partial<ProfileRecord> = {}): ProfileRecord => ({
  id: 'a1',
  name: 'Ada',
  lantern: 'moon',
  storageKey: LEGACY_PROGRESS_KEY,
  createdAt: '2026-12-01T10:00:00.000Z',
  lastPlayedAt: '2026-12-02T10:00:00.000Z',
  ...over,
})

beforeEach(async () => {
  await freshDevice()
})

describe('sanitiseRegistry (REQ-P07-07)', () => {
  it.each([null, undefined, 42, 'text', [], { profiles: 'nope' }, { profiles: [null, 3, 'x'] }])('turns %j into an empty list', (raw) => {
    expect(sanitiseRegistry(raw)).toEqual([])
  })

  it('keeps good records in creation order and drops damaged ones', () => {
    const b = good({ id: 'b2', name: 'Ben', lantern: 'star', storageKey: profileProgressKey('b2'), createdAt: '2026-12-03T00:00:00.000Z' })
    const list = sanitiseRegistry({
      profiles: [
        b,
        good(),
        good({ id: 'bad id!', name: 'Cy', lantern: 'drop' }),
        good({ id: 'c3', name: '<script>', lantern: 'drop', storageKey: profileProgressKey('c3') }),
        good({ id: 'd4', name: 'Dee', lantern: 'sun' as never, storageKey: profileProgressKey('d4') }),
        good({ id: 'e5', name: 'Eve', lantern: 'leaf', storageKey: 'somewhere-else' }),
        good({ id: 'f6', name: 'Fin', lantern: 'key', storageKey: profileProgressKey('f6'), createdAt: 'yesterday' }),
        good({ id: 'g7', name: '  Gus ', lantern: 'feather', storageKey: profileProgressKey('g7') }),
      ],
    })
    expect(list.map((p) => p.id)).toEqual(['a1', 'b2'])
  })

  it('fixes a damaged lastPlayedAt from createdAt', () => {
    expect(sanitiseRegistry({ profiles: [good({ lastPlayedAt: 'never' })] })[0]?.lastPlayedAt).toBe('2026-12-01T10:00:00.000Z')
  })

  it('drops duplicate ids, names (any case), lanterns and storage keys, keeping the earliest', () => {
    const list = sanitiseRegistry({
      profiles: [
        good(),
        good({ name: 'Other', lantern: 'star', storageKey: LEGACY_PROGRESS_KEY }),
        good({ id: 'b2', name: 'ADA', lantern: 'star', storageKey: profileProgressKey('b2') }),
        good({ id: 'c3', name: 'Cy', lantern: 'moon', storageKey: profileProgressKey('c3') }),
        good({ id: 'd4', name: 'Dee', lantern: 'drop', storageKey: LEGACY_PROGRESS_KEY }),
      ],
    })
    expect(list.map((p) => p.id)).toEqual(['a1'])
  })

  it('keeps at most five', () => {
    const lanterns = ['moon', 'star', 'drop', 'leaf', 'key', 'feather'] as const
    const many = lanterns.map((lantern, i) =>
      good({ id: `p${i}`, name: `Kid ${i}`, lantern, storageKey: profileProgressKey(`p${i}`), createdAt: `2026-12-0${i + 1}T00:00:00.000Z` }),
    )
    expect(sanitiseRegistry({ profiles: many })).toHaveLength(MAX_PROFILES)
  })

  it('never removes a storage key', () => {
    const spy = vi.spyOn(Storage.prototype, 'removeItem')
    sanitiseRegistry({ profiles: [good(), 'junk'] })
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })
})

describe('createProfile (REQ-P03, P04-02, P05-03)', () => {
  it('gives the first explorer the original save key and later explorers their own', () => {
    const a = mustCreate('Ada', 'moon')
    const b = mustCreate('Ben', 'star')
    expect(a.storageKey).toBe(LEGACY_PROGRESS_KEY)
    expect(b.storageKey).toBe(profileProgressKey(b.id))
  })

  it('stores the normalised name and persists the registry', () => {
    mustCreate('  Ada   B ', 'moon')
    const stored = JSON.parse(localStorage.getItem(PROFILES_KEY) ?? '{}') as { state: { profiles: ProfileRecord[] }; version: number }
    expect(stored.version).toBe(1)
    expect(stored.state.profiles[0]?.name).toBe('Ada B')
  })

  it('says why it refuses, and never throws', () => {
    mustCreate('Ada', 'moon')
    const create = useProfileStore.getState().createProfile
    expect(create('ADA', 'star')).toEqual({ ok: false, reason: 'name-taken' })
    expect(create('', 'star')).toEqual({ ok: false, reason: 'name' })
    expect(create('Ben', 'moon')).toEqual({ ok: false, reason: 'lantern-taken' })
    expect(create('Ben', 'sun' as never)).toEqual({ ok: false, reason: 'lantern-taken' })
  })

  it('refuses a sixth explorer', () => {
    ;(['moon', 'star', 'drop', 'leaf', 'key'] as const).forEach((l, i) => mustCreate(`Kid ${i}`, l))
    expect(useProfileStore.getState().createProfile('Six', 'feather')).toEqual({ ok: false, reason: 'full' })
    expect(useProfileStore.getState().profiles).toHaveLength(5)
  })

  it('hands the original key to the next new explorer once its owner record is gone', () => {
    const a = mustCreate('Ada', 'moon')
    mustCreate('Ben', 'star')
    useProfileStore.getState().removeRecord(a.id)
    expect(mustCreate('Cy', 'moon').storageKey).toBe(LEGACY_PROGRESS_KEY)
  })
})
