import { describe, expect, it } from 'vitest'

import { ACTIVITY_IDS } from './activityIds'
import { levelOf, realmCompleted, shouldPlayFinale } from './restoration'

const ids = ACTIVITY_IDS['whispering-wilds']

function permutations<T>(list: readonly T[]): T[][] {
  if (list.length <= 1) return [list.slice()]
  return list.flatMap((x, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((p) => [x, ...p]))
}

describe('restoration (design §4.4, D2)', () => {
  it('counts only the realm\u2019s own activities', () => {
    const done = realmCompleted('whispering-wilds', ['firefly-sequence', 'letter-hunt', 'count-to-10'])
    expect([...done]).toEqual(['firefly-sequence'])
    expect(levelOf(done)).toBe(1)
    expect(levelOf(new Set(ids))).toBe(3)
    expect(levelOf(new Set())).toBe(0)
  })

  it('plays the finale exactly once, on the second completion, for every order', () => {
    for (const order of permutations(ids)) {
      let finaleSeen = false
      let plays = 0
      const done = new Set<string>()
      order.forEach((id, i) => {
        const before = new Set(done)
        done.add(id)
        if (shouldPlayFinale(before, done, finaleSeen)) {
          plays += 1
          finaleSeen = true
          expect(i).toBe(1)
        }
      })
      expect(plays).toBe(1)
    }
  })

  it('does not replay once seen, and a replayed activity does not trigger it', () => {
    const one = new Set([ids[0]])
    const two = new Set([ids[0], ids[1]])
    expect(shouldPlayFinale(one, two, true)).toBe(false)
    expect(shouldPlayFinale(two, two, false)).toBe(false)
  })
})
