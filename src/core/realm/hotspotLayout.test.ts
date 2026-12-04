import { describe, expect, it } from 'vitest'

import { CENTRAL_COLUMN, MIN_HIT_DIAMETER, hotspotLayoutProblems } from './hotspotLayout'
import type { HotspotCircle } from './hotspotLayout'

const good: HotspotCircle[] = [
  { id: 'paths', x: 700, y: 620 },
  { id: 'fireflies', x: 860, y: 480 },
  { id: 'riddles', x: 720, y: 360 },
]

describe('hotspotLayoutProblems (REQ-R02-03, design §4.2)', () => {
  it('passes a layout inside the column, apart, and clear of the foreground', () => {
    expect(hotspotLayoutProblems(good, [{ id: 'ferns', x: 0, y: 780, width: 1600, height: 120 }])).toEqual([])
  })

  it('the column and the minimum match the requirement', () => {
    expect(CENTRAL_COLUMN).toEqual({ left: 592, right: 1008, top: 250, bottom: 760 })
    expect(MIN_HIT_DIAMETER).toBe(124)
  })

  it('fails a hit circle smaller than 124 units', () => {
    expect(hotspotLayoutProblems([{ id: 'tiny', x: 800, y: 500, diameter: 100 }])).toEqual(['tiny: diameter 100 is under 124'])
  })

  it.each([
    ['left', { id: 'h', x: 653, y: 500 }],
    ['right', { id: 'h', x: 947, y: 500 }],
    ['top', { id: 'h', x: 800, y: 311 }],
    ['bottom', { id: 'h', x: 800, y: 699 }],
  ])('fails a circle that leaves the column at the %s', (_side, h) => {
    expect(hotspotLayoutProblems([h])).toEqual([expect.stringContaining('leaves the central column')])
  })

  it('accepts circles touching the column edge exactly', () => {
    expect(hotspotLayoutProblems([{ id: 'edge', x: 654, y: 312 }])).toEqual([])
  })

  it('fails overlapping hotspots, and accepts ones that just touch', () => {
    expect(hotspotLayoutProblems([{ id: 'a', x: 800, y: 500 }, { id: 'b', x: 900, y: 500 }])).toEqual(['a and b overlap'])
    expect(hotspotLayoutProblems([{ id: 'a', x: 700, y: 500 }, { id: 'b', x: 824, y: 500 }])).toEqual([])
  })

  it('fails a hotspot the L6 foreground covers', () => {
    const bridge = { id: 'bridge', x: 560, y: 600, width: 100, height: 200 }
    expect(hotspotLayoutProblems(good, [bridge])).toEqual(['paths: covered by foreground bridge'])
  })
})
