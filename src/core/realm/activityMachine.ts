import { nextTier } from './adaptiveTier'
import { canFinishTogether, canTryDifferent } from './hintLadder'
import type { ActivityPhase, RoundResult, Tier } from './types'

// ═══════════════════════════════════════════════════════════════════════════
// The activity lifecycle (design §3.2, REQ-R03-05). A pure reducer, so every
// activity is testable without a browser pointer.
//
//   intro ─start→ playing ─notYet→ feedback ─(next | notYet | fit)→ …
//   playing/feedback ─fit | together→ roundComplete ─next→ playing | complete
//   playing/feedback ─skip→ playing (same round, new content, no cost)
//   any ─exit→ intro (the current round starts again next time)
// ═══════════════════════════════════════════════════════════════════════════

export interface CompletedRound extends RoundResult {
  tier: Tier
}

export interface ActivityState {
  phase: ActivityPhase
  /** 0-based index of the current round. */
  round: number
  totalRounds: number
  tier: Tier
  /** Attempts this round that did not fit. */
  tries: number
  /** "Try a different one" presses this round; changes the content seed. */
  skips: number
  /** Rounds completed in this run, oldest first. */
  history: readonly CompletedRound[]
}

export type ActivityEvent =
  | { type: 'start' }
  | { type: 'fit' }
  | { type: 'notYet' }
  | { type: 'skip' }
  | { type: 'together' }
  | { type: 'next' }
  | { type: 'exit' }

export function initialActivityState(totalRounds: number, tier: Tier, completedRounds = 0): ActivityState {
  return {
    phase: 'intro',
    round: Math.min(completedRounds, totalRounds - 1),
    totalRounds,
    tier,
    tries: 0,
    skips: 0,
    history: [],
  }
}

function finishRound(state: ActivityState, guided: boolean): ActivityState {
  const done: CompletedRound = { tries: state.tries, guided, tier: state.tier }
  return { ...state, phase: 'roundComplete', history: [...state.history, done] }
}

const PLAYABLE: readonly ActivityPhase[] = ['playing', 'feedback']

export function activityReducer(state: ActivityState, event: ActivityEvent): ActivityState {
  const playable = PLAYABLE.includes(state.phase)
  switch (event.type) {
    case 'start':
      return state.phase === 'intro' ? { ...state, phase: 'playing' } : state
    case 'fit':
      return playable ? finishRound(state, false) : state
    case 'together':
      return playable && canFinishTogether(state.tries) ? finishRound(state, true) : state
    case 'notYet':
      return playable ? { ...state, phase: 'feedback', tries: state.tries + 1 } : state
    case 'skip':
      return playable && canTryDifferent(state.tries)
        ? { ...state, phase: 'playing', tries: 0, skips: state.skips + 1 }
        : state
    case 'next': {
      if (state.phase === 'feedback') return { ...state, phase: 'playing' }
      if (state.phase !== 'roundComplete') return state
      if (state.round + 1 >= state.totalRounds) return { ...state, phase: 'complete' }
      const atTier = state.history.filter((r) => r.tier === state.tier)
      return {
        ...state,
        phase: 'playing',
        round: state.round + 1,
        tier: nextTier(state.tier, atTier),
        tries: 0,
        skips: 0,
      }
    }
    case 'exit':
      return state.phase === 'complete' ? state : { ...state, phase: 'intro', tries: 0, skips: 0 }
  }
}
