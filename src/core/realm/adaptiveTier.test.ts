import { describe, expect, it } from 'vitest'

import { activityReducer, initialActivityState } from './activityMachine'
import type { ActivityEvent } from './activityMachine'
import { nextTier, startTier } from './adaptiveTier'
import { seededRandom } from './performance'

const easy = { tries: 0, guided: false }
const hard = { tries: 3, guided: false }
const guided = { tries: 4, guided: true }

describe('adaptiveTier (design §3.9)', () => {
  it('starts at tier 1, or tier 2 on replay', () => {
    expect(startTier(false)).toBe(1)
    expect(startTier(true)).toBe(2)
  })

  it.each([
    ['one easy round', 1, [easy], 1],
    ['two easy rounds', 1, [easy, easy], 2],
    ['two rounds, one needed step 3', 1, [easy, hard], 1],
    ['three rounds after a struggle', 1, [easy, hard, easy], 2],
    ['a guided round needs a third', 2, [guided, easy], 2],
    ['tier 3 stays at 3', 3, [easy, easy, easy], 3],
  ] as const)('%s', (_name, tier, rounds, expected) => {
    expect(nextTier(tier, rounds)).toBe(expected)
  })

  it('never goes down over 1,000 random histories', () => {
    const random = seededRandom(0x5eed)
    const events: ActivityEvent[] = [{ type: 'fit' }, { type: 'notYet' }, { type: 'together' }, { type: 'skip' }, { type: 'next' }]
    for (let run = 0; run < 1000; run++) {
      let state = activityReducer(initialActivityState(5, random() < 0.5 ? 1 : 2), { type: 'start' })
      let lowest = state.tier
      for (let step = 0; step < 60 && state.phase !== 'complete'; step++) {
        state = activityReducer(state, events[Math.floor(random() * events.length)])
        expect(state.tier).toBeGreaterThanOrEqual(lowest)
        lowest = state.tier
      }
    }
  })
})
