import { hintStep } from './hintLadder'
import type { RoundResult, Tier } from './types'

// Gentle tier progression (design §3.9). A run starts at tier 1, or tier 2
// when the activity was completed before. The tier rises after two rounds at
// the current tier, or after three if either of the first two needed hint
// step 3 or was finished together. It never goes down and is never shown.

export function startTier(completedBefore: boolean): Tier {
  return completedBefore ? 2 : 1
}

/** `roundsAtTier` are the rounds completed so far at `tier`, oldest first. */
export function nextTier(tier: Tier, roundsAtTier: readonly RoundResult[]): Tier {
  if (tier === 3) return 3
  const struggled = roundsAtTier.slice(0, 2).some((r) => r.guided || hintStep(r.tries) >= 3)
  const needed = struggled ? 3 : 2
  if (roundsAtTier.length < needed) return tier
  return tier === 1 ? 2 : 3
}
