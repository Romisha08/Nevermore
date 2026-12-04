import { useEffect, useMemo, useReducer, useRef } from 'react'

import { useProgressStore } from '@core/progress/progressStore'
import type { RealmId } from '@core/types/realm'

import { activityReducer, initialActivityState } from '../activityMachine'
import type { ActivityState } from '../activityMachine'
import { startTier } from '../adaptiveTier'
import { roundSeed } from '../contentPicker'
import { hintStep } from '../hintLadder'
import type { ActivityDefinition, ActivityRun } from '../types'

/** How long a finished round is celebrated before the next one starts. */
export const CELEBRATE_MS = 900
export const CELEBRATE_STILL_MS = 400

export interface ActivityRunOptions {
  realmId: RealmId
  definition: ActivityDefinition
  completedBefore: boolean
  still: boolean
  /** Called once when the last round is done. The shell records completion. */
  onComplete: () => void
}

/**
 * One run of an activity (design §3.7): the lifecycle reducer, the hint ladder,
 * the gentle tier and a stable content seed. Each finished round is saved at
 * the round boundary (REQ-R05-07); leaving mid-round restarts that round.
 */
export function useActivityRun({ realmId, definition, completedBefore, still, onComplete }: ActivityRunOptions): {
  run: ActivityRun
  state: ActivityState
} {
  const total = definition.requiredRounds
  const [state, dispatch] = useReducer(activityReducer, undefined, () => {
    const saved = useProgressStore.getState().activity[realmId].rounds[definition.id] ?? 0
    return activityReducer(initialActivityState(total, startTier(completedBefore), saved), { type: 'start' })
  })

  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  // Save each finished round once, then move on after a short celebration.
  const recorded = useRef(-1)
  useEffect(() => {
    if (state.phase !== 'roundComplete') return
    if (recorded.current !== state.round) {
      recorded.current = state.round
      useProgressStore.getState().recordRound(realmId, definition.id, total)
    }
    const timer = setTimeout(
      () => {
        dispatch({ type: 'next' })
      },
      still ? CELEBRATE_STILL_MS : CELEBRATE_MS,
    )
    return () => {
      clearTimeout(timer)
    }
  }, [state.phase, state.round, realmId, definition.id, total, still])

  const completedOnce = useRef(false)
  useEffect(() => {
    if (state.phase !== 'complete' || completedOnce.current) return
    completedOnce.current = true
    onCompleteRef.current()
  }, [state.phase])

  const run = useMemo<ActivityRun>(
    () => ({
      phase: state.phase,
      round: state.round,
      totalRounds: state.totalRounds,
      tier: state.tier,
      hintStep: hintStep(state.tries),
      seed: roundSeed(realmId, definition.id, state.round, state.skips),
      tried: state.tries > 0,
      fit: () => {
        dispatch({ type: 'fit' })
      },
      notYet: () => {
        dispatch({ type: 'notYet' })
      },
      skipRound: () => {
        dispatch({ type: 'skip' })
      },
      finishTogether: () => {
        dispatch({ type: 'together' })
      },
    }),
    [state, realmId, definition.id],
  )
  return { run, state }
}
