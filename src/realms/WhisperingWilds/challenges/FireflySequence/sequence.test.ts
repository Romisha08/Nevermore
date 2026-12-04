import { describe, expect, it } from 'vitest'

import { assertPool } from '@core/realm/contentPicker'

import { CUE_MS, FIREFLY_ROUNDS, GAP_MS, initialSequence, scheduleLength, sequenceReducer, unusedFireflies, watchSchedule } from './sequence'

describe('Firefly Sequence content (design §6.2)', () => {
  it('has at least 6 rounds per tier', () => {
    expect(() => {
      assertPool(FIREFLY_ROUNDS, 'firefly-sequence')
    }).not.toThrow()
  })

  it.each([
    [1, 3, 2, 3],
    [2, 4, 3, 4],
    [3, 5, 4, 6],
  ] as const)('tier %i: %i fireflies and sequences of %i to %i', (tier, count, min, max) => {
    for (const r of FIREFLY_ROUNDS[tier]) {
      expect(r.count).toBe(count)
      expect(r.sequence.length).toBeGreaterThanOrEqual(min)
      expect(r.sequence.length).toBeLessThanOrEqual(max)
      for (const f of r.sequence) expect(f).toBeLessThan(count)
    }
  })
})

describe('the watch schedule never flashes', () => {
  it('each cue lasts at least 0.9 s with a 0.3 s gap, under 3 per second', () => {
    expect(CUE_MS).toBeGreaterThanOrEqual(900)
    expect(GAP_MS).toBe(300)
    const cues = watchSchedule([0, 1, 2, 1])
    for (const c of cues) expect(c.endMs - c.startMs).toBeGreaterThanOrEqual(900)
    for (let i = 1; i < cues.length; i++) expect(cues[i].startMs - cues[i - 1].endMs).toBe(GAP_MS)
    const perSecond = cues.length / (scheduleLength([0, 1, 2, 1]) / 1000)
    expect(perSecond).toBeLessThan(3)
  })
})

describe('sequenceReducer', () => {
  const seq = [2, 0, 1]
  const reduce = (s: ReturnType<typeof initialSequence>, ...taps: number[]) =>
    taps.reduce((acc, f) => sequenceReducer(seq, acc, { type: 'tap', firefly: f }), s)
  const answering = sequenceReducer(seq, initialSequence(seq), { type: 'watched' })

  it('ignores taps while the fireflies are dancing', () => {
    expect(reduce(initialSequence(seq), 2)).toEqual(initialSequence(seq))
  })

  it('finishes when every firefly is tapped in order', () => {
    expect(reduce(answering, 2, 0, 1).mode).toBe('done')
  })

  it('a miss replays up to the miss, then carries on from there with nothing lost', () => {
    const missed = reduce(answering, 2, 1)
    expect(missed).toMatchObject({ mode: 'watch', position: 1, watchUpTo: 1, pulseNext: true })
    const back = sequenceReducer(seq, missed, { type: 'watched' })
    expect(reduce(back, 0, 1).mode).toBe('done')
  })

  it('never lengthens the sequence inside a round', () => {
    let s = answering
    for (let i = 0; i < 20; i++) s = sequenceReducer(seq, sequenceReducer(seq, s, { type: 'tap', firefly: 9 }), { type: 'watched' })
    expect(s.watchUpTo).toBeLessThanOrEqual(seq.length)
    expect(s.mode).toBe('answer')
  })

  it('"Watch again" replays the whole dance and keeps the place', () => {
    const one = reduce(answering, 2)
    expect(sequenceReducer(seq, one, { type: 'watchAgain' })).toMatchObject({ mode: 'watch', position: 1, watchUpTo: 3 })
  })

  it('finds the fireflies the sequence never uses', () => {
    expect(unusedFireflies({ id: 'x', count: 5, sequence: [0, 2] })).toEqual([1, 3, 4])
  })
})
