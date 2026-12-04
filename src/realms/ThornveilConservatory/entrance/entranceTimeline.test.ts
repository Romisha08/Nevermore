import { describe, expect, it } from 'vitest'

import {
  BEATS,
  beatTiming,
  captionAt,
  decideThornveilEntry,
  entryLengthMs,
  PETAL_OPEN_S,
  petalDelay,
  shouldMarkSeen,
  START_AT,
  THORNVEIL_ENTRY_MAX_MS,
} from './entranceTimeline'

describe('the Thornveil entry decision', () => {
  it('plays the full cinematic first, the short version after, and the Still view under Still scene', () => {
    expect(decideThornveilEntry({ seen: false, still: false })).toBe('full')
    expect(decideThornveilEntry({ seen: true, still: false })).toBe('short')
    expect(decideThornveilEntry({ seen: false, still: true })).toBe('still')
    expect(decideThornveilEntry({ seen: true, still: true })).toBe('still')
  })

  it('marks the entrance seen only after the full cinematic', () => {
    expect(shouldMarkSeen('full')).toBe(true)
    expect(shouldMarkSeen('short')).toBe(false)
    expect(shouldMarkSeen('still')).toBe(false)
  })
})

describe('the stage order (approved visual direction)', () => {
  const end = (b: keyof typeof BEATS) => BEATS[b][0] + BEATS[b][1]

  it('keeps the screen black before the gate appears', () => {
    expect(BEATS.appear[0]).toBeGreaterThan(0)
    expect(BEATS.approach[0]).toBeGreaterThan(0)
  })

  it('runs approach, bloom, opening, reveal and travel in order', () => {
    expect(end('approach')).toBeLessThanOrEqual(BEATS.bloom[0])
    expect(end('bloom')).toBeLessThanOrEqual(BEATS.open[0])
    expect(BEATS.loosen[0]).toBeLessThan(BEATS.open[0])
    expect(BEATS.pulse[0]).toBeLessThan(BEATS.open[0])
    expect(end('open')).toBeLessThanOrEqual(BEATS.travel[0])
    expect(BEATS.handoff[0]).toBeGreaterThanOrEqual(end('travel'))
  })

  it('never shows the kingdom before the panels start to open', () => {
    expect(BEATS.reveal[0]).toBeGreaterThanOrEqual(BEATS.open[0])
  })

  it('opens every petal inside the bloom beat, one after another', () => {
    const rings = [9, 8, 6]
    let previous = -1
    rings.forEach((count, r) => {
      for (let k = 0; k < count; k++) {
        const d = petalDelay(r, k, count)
        expect(d + PETAL_OPEN_S).toBeLessThanOrEqual(BEATS.bloom[1])
        if (k > 0) expect(d).toBeGreaterThan(previous)
        previous = d
      }
    })
  })

  it('fits inside the shell cap in every mode', () => {
    for (const mode of ['full', 'short', 'still'] as const) expect(entryLengthMs(mode)).toBeLessThan(THORNVEIL_ENTRY_MAX_MS)
    expect(entryLengthMs('short')).toBeLessThan(entryLengthMs('full'))
  })
})

describe('beatTiming', () => {
  it('reports finished, joined and future beats for a showing that starts part-way', () => {
    expect(beatTiming('approach', START_AT.short).done).toBe(true)
    const turn = beatTiming('turn', START_AT.short)
    expect(turn.joined).toBe(true)
    expect(turn.progress).toBeGreaterThan(0)
    expect(turn.progress).toBeLessThan(1)
    const open = beatTiming('open', START_AT.short)
    expect(open).toMatchObject({ done: false, joined: false, duration: BEATS.open[1] })
    expect(open.delay).toBeCloseTo(BEATS.open[0] - START_AT.short)
  })
})

describe('captions', () => {
  it('has no line during the black void, then one per stage group', () => {
    expect(captionAt(0)).toBe(-1)
    expect(captionAt(BEATS.approach[0])).toBe(0)
    expect(captionAt(BEATS.open[0] + 0.1)).toBe(2)
    expect(captionAt(BEATS.travel[0] + 1)).toBe(3)
  })
})
