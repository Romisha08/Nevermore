import { describe, expect, it } from 'vitest'

import { assertPool } from '@core/realm/contentPicker'
import { findForbidden } from '@core/realm/feedbackCopy'

import { FOREST_OBJECTS, RIDDLES, answersOf, clueText, fitsRiddle, objectById, reasonFor } from './riddles'

describe('Ancient Tree riddles content (design §6.3)', () => {
  it('has at least 18 forest objects and 6 riddles per tier', () => {
    expect(FOREST_OBJECTS.length).toBeGreaterThanOrEqual(18)
    expect(() => {
      assertPool(RIDDLES, 'ancient-tree-riddles')
    }).not.toThrow()
  })

  it.each([...RIDDLES[1], ...RIDDLES[2]].map((r) => [r.id, r] as const))('%s (tiers 1–2): exactly one object fits', (_id, r) => {
    expect(answersOf(r)).toHaveLength(1)
    expect(r.objects).toHaveLength(6)
  })

  it.each(RIDDLES[3].map((r) => [r.id, r] as const))('%s (tier 3): at least one object fits', (_id, r) => {
    expect(answersOf(r).length).toBeGreaterThanOrEqual(1)
    expect(r.objects).toHaveLength(6)
  })

  it('handles negation and group clues', () => {
    const notBall = RIDDLES[3].find((r) => r.id === 'r3-round-not-ball')
    const withAcorn = RIDDLES[3].find((r) => r.id === 'r3-with-acorn')
    if (!notBall || !withAcorn) throw new Error('missing riddles')
    expect(fitsRiddle(objectById('ball'), notBall)).toBe(false)
    expect(fitsRiddle(objectById('apple'), notBall)).toBe(true)
    expect(fitsRiddle(objectById('leaf'), withAcorn)).toBe(true)
    expect(fitsRiddle(objectById('acorn'), withAcorn)).toBe(false)
  })

  it('gives a short, kind reason for every object that does not fit', () => {
    for (const r of [...RIDDLES[1], ...RIDDLES[2], ...RIDDLES[3]]) {
      for (const id of r.objects) {
        const o = objectById(id)
        if (fitsRiddle(o, r)) continue
        const reason = reasonFor(o, r)
        expect(reason.length).toBeGreaterThan(0)
        expect(findForbidden(reason), reason).toEqual([])
      }
      for (const c of r.clues) expect(findForbidden(clueText(c))).toEqual([])
    }
  })

  it('names what an offered ball has, then what the clue asks', () => {
    const r = RIDDLES[3].find((x) => x.id === 'r3-round-not-ball')
    if (!r) throw new Error('missing')
    expect(reasonFor(objectById('ball'), r)).toBe('The ball is round. It is a ball. The clue says it is not a ball.')
  })
})
