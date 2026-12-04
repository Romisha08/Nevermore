import type { ContentPool } from '@core/realm/contentPicker'

import type { GlyphName } from '../../components/glyphs'

// ═══════════════════════════════════════════════════════════════════════════
// The Firefly Sequence logic (design §6.2). Pure. The watch phase is a fixed
// schedule (1.0 s per cue, 0.3 s gap: under 1 cue per second, never a
// flash). The answer phase has no timer at all. A miss replays the sequence
// up to the miss, then the child carries on from there. Nothing is lost.
// ═══════════════════════════════════════════════════════════════════════════

export const CUE_MS = 1000
export const GAP_MS = 300
/** Each firefly's own shape (design §6.2): shape, number and light, never light alone. */
export const FIREFLY_GLYPHS: readonly GlyphName[] = ['star', 'moon', 'leaf', 'drop', 'flower']

export interface FireflyRound {
  id: string
  /** How many fireflies hover in the meadow (3, 4 or 5). */
  count: 3 | 4 | 5
  /** Firefly indexes in the order they light. */
  sequence: readonly number[]
}

export interface Cue {
  /** 0-based position in the sequence. */
  step: number
  firefly: number
  startMs: number
  endMs: number
}

/** The watch phase for the first `upTo` steps (the whole sequence by default). */
export function watchSchedule(sequence: readonly number[], upTo = sequence.length): Cue[] {
  return sequence.slice(0, upTo).map((firefly, step) => {
    const startMs = step * (CUE_MS + GAP_MS)
    return { step, firefly, startMs, endMs: startMs + CUE_MS }
  })
}

export function scheduleLength(sequence: readonly number[], upTo = sequence.length): number {
  return upTo === 0 ? 0 : upTo * CUE_MS + (upTo - 1) * GAP_MS
}

export interface SequenceState {
  mode: 'watch' | 'answer' | 'done'
  /** Fireflies tapped correctly so far. */
  position: number
  /** How many steps the current watch phase shows. */
  watchUpTo: number
  /** Set after a replay: the firefly that comes next pulses softly. */
  pulseNext: boolean
}

export type SequenceEvent = { type: 'watched' } | { type: 'tap'; firefly: number } | { type: 'watchAgain' }

export function initialSequence(sequence: readonly number[]): SequenceState {
  return { mode: 'watch', position: 0, watchUpTo: sequence.length, pulseNext: false }
}

export function sequenceReducer(sequence: readonly number[], state: SequenceState, event: SequenceEvent): SequenceState {
  switch (event.type) {
    case 'watched':
      return state.mode === 'watch' ? { ...state, mode: 'answer' } : state
    case 'watchAgain':
      return state.mode === 'done' ? state : { ...state, mode: 'watch', watchUpTo: sequence.length, pulseNext: false }
    case 'tap': {
      if (state.mode !== 'answer') return state
      if (event.firefly === sequence[state.position]) {
        const position = state.position + 1
        return position >= sequence.length ? { ...state, mode: 'done', position, pulseNext: false } : { ...state, position, pulseNext: false }
      }
      // A miss: watch again up to (not including) the miss, then carry on from there.
      return { ...state, mode: 'watch', watchUpTo: state.position, pulseNext: true }
    }
  }
}

/** True for the tap that is a miss, before it is reduced. */
export function isMiss(sequence: readonly number[], state: SequenceState, firefly: number): boolean {
  return state.mode === 'answer' && firefly !== sequence[state.position]
}

/** Fireflies the sequence never uses; at hint step 3 one of them flies away. */
export function unusedFireflies(round: FireflyRound): number[] {
  return Array.from({ length: round.count }, (_, i) => i).filter((i) => !round.sequence.includes(i))
}

const r = (id: string, count: FireflyRound['count'], sequence: number[]): FireflyRound => ({ id, count, sequence })

/** At least 6 per tier (design §6.2). Tier 1: 3 fireflies, 2–3 cues; tier 2: 4, 3–4; tier 3: 5, 4–6. */
export const FIREFLY_ROUNDS: ContentPool<FireflyRound> = {
  1: [r('f1-a', 3, [0, 2]), r('f1-b', 3, [1, 0]), r('f1-c', 3, [2, 1]), r('f1-d', 3, [0, 1, 2]), r('f1-e', 3, [2, 0, 1]), r('f1-f', 3, [1, 2, 0])],
  2: [
    r('f2-a', 4, [0, 3, 1]),
    r('f2-b', 4, [2, 0, 3]),
    r('f2-c', 4, [3, 1, 2]),
    r('f2-d', 4, [1, 3, 0, 2]),
    r('f2-e', 4, [0, 2, 1, 3]),
    r('f2-f', 4, [2, 3, 1, 0]),
  ],
  3: [
    r('f3-a', 5, [4, 1, 3, 0]),
    r('f3-b', 5, [2, 0, 4, 1]),
    r('f3-c', 5, [1, 3, 0, 4, 2]),
    r('f3-d', 5, [3, 0, 2, 4, 1]),
    r('f3-e', 5, [0, 4, 1, 3, 2, 4]),
    r('f3-f', 5, [2, 4, 0, 3, 1, 0]),
  ],
}
