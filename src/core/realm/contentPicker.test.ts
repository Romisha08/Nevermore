import { describe, expect, it } from 'vitest'

import { ContentPoolError, assertPool, hashSeed, pickContent, roundSeed } from './contentPicker'
import type { ContentPool } from './contentPicker'

const items = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}` }))
const pool: ContentPool<{ id: string }> = { 1: items('a', 6), 2: items('b', 7), 3: items('c', 8) }

describe('contentPicker (design §3.9)', () => {
  it('is deterministic for a seed', () => {
    expect(pickContent(pool, 2, 1234, new Set())).toEqual(pickContent(pool, 2, 1234, new Set()))
  })

  it('never repeats an item within a run while unseen items remain', () => {
    const seen = new Set<string>()
    for (let round = 0; round < 6; round++) {
      const item = pickContent(pool, 1, roundSeed('whispering-wilds', 'firefly-sequence', round, 0), seen)
      expect(seen.has(item.id)).toBe(false)
      seen.add(item.id)
    }
    expect(seen.size).toBe(6)
    expect(() => pickContent(pool, 1, 7, seen)).not.toThrow()
  })

  it('gives a different seed for a skipped round', () => {
    expect(roundSeed('r', 'a', 0, 0)).not.toBe(roundSeed('r', 'a', 0, 1))
    expect(hashSeed('x')).toBe(hashSeed('x'))
  })

  it('rejects pools with fewer than 6 items per tier or repeated ids', () => {
    expect(() => {
      assertPool(pool, 'ok')
    }).not.toThrow()
    expect(() => {
      assertPool({ ...pool, 3: items('c', 5) }, 'short')
    }).toThrow(ContentPoolError)
    expect(() => {
      assertPool({ ...pool, 1: [...items('a', 5), { id: 'a0' }] }, 'dup')
    }).toThrow(/repeats/)
  })
})
