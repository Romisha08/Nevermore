import type { HintStep } from './types'

// The four-step hint ladder (design §3.9, REQ-R04-03). `tries` counts the
// attempts in this round that did not fit. Step 4 always lets the round be
// finished together, so no child is ever stuck.

export function hintStep(tries: number): HintStep {
  if (tries <= 0) return 0
  if (tries >= 4) return 4
  return tries as HintStep
}

/** "Try a different one" appears after the first attempt (REQ-R04-04). */
export function canTryDifferent(tries: number): boolean {
  return tries >= 1
}

/** "Let's do this one together" is offered at step 4. */
export function canFinishTogether(tries: number): boolean {
  return hintStep(tries) === 4
}
