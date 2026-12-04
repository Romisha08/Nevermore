import { describe, expect, it } from 'vitest'

import { canFinishTogether, canTryDifferent, hintStep } from './hintLadder'

describe('hintLadder (design §3.9)', () => {
  it.each([
    [0, 0, false, false],
    [1, 1, true, false],
    [2, 2, true, false],
    [3, 3, true, false],
    [4, 4, true, true],
    [9, 4, true, true],
    [-1, 0, false, false],
  ])('after %i tries: step %i, try-different %s, together %s', (tries, step, different, together) => {
    expect(hintStep(tries)).toBe(step)
    expect(canTryDifferent(tries)).toBe(different)
    expect(canFinishTogether(tries)).toBe(together)
  })
})
