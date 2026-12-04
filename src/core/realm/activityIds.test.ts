import { describe, expect, it } from 'vitest'

import { REALM_IDS, isRealmId } from '@core/types/realm'

import { ACTIVITY_IDS, isActivityOf } from './activityIds'

describe('ACTIVITY_IDS (design §3.5)', () => {
  it('has three unique kebab-case ids for every realm, 18 in all', () => {
    const all: string[] = []
    for (const realm of REALM_IDS) {
      const ids = ACTIVITY_IDS[realm]
      expect(ids).toHaveLength(3)
      for (const id of ids) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/)
      all.push(...ids)
    }
    expect(all).toHaveLength(18)
    expect(new Set(all).size).toBe(18)
  })

  it('knows which realm an activity belongs to', () => {
    expect(isActivityOf('whispering-wilds', 'firefly-sequence')).toBe(true)
    expect(isActivityOf('whispering-wilds', 'letter-hunt')).toBe(false)
  })
})

describe('isRealmId', () => {
  it.each(REALM_IDS)('accepts %s', (id) => {
    expect(isRealmId(id)).toBe(true)
  })

  it.each(['', 'atlas', 'Whispering-Wilds', 'whispering-wilds ', 'hollow_hearth', '../atlas'])('rejects %j', (id) => {
    expect(isRealmId(id)).toBe(false)
  })
})
