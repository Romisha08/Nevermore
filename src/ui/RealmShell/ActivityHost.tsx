import { Suspense, useEffect, useRef, useState } from 'react'
import type { Ref } from 'react'

import { celebrateLine, lineForHint } from '@core/realm/feedbackCopy'
import { canFinishTogether, canTryDifferent } from '@core/realm/hintLadder'
import { useActivityRun } from '@core/realm/hooks/useActivityRun'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityDefinition, ActivityView, CharacterApi } from '@core/realm/types'
import type { RealmId } from '@core/types/realm'
import { ActivityFrame } from '@ui/ActivityFrame'
import { FeedbackBurst } from '@ui/FeedbackBurst'
import type { FeedbackGlyph } from '@ui/FeedbackBurst'

export interface ActivityHostProps {
  realmId: RealmId
  definition: ActivityDefinition
  View: ActivityView
  completedBefore: boolean
  still: boolean
  glyph: FeedbackGlyph
  character: CharacterApi
  announce: (text: string) => void
  headingRef: Ref<HTMLHeadingElement>
  onExit: () => void
  onComplete: () => void
}

/**
 * One open activity (design §3.6 step 5): the frame, the lazy view, the run,
 * and the gentle feedback that every activity shares. Sound is only a
 * companion: every cue here also has text and a shape (REQ-R07-05).
 */
export function ActivityHost(props: ActivityHostProps) {
  const { realmId, definition, View, completedBefore, still, glyph, character, announce, headingRef, onExit, onComplete } = props
  const { run, state } = useActivityRun({ realmId, definition, completedBefore, still, onComplete })
  const play = useRealmAudio()
  const [demoRequest, setDemoRequest] = useState(0)

  // Feedback follows the phase: a kind line for "not yet", a celebration for a fit.
  const lastPhase = useRef(state.phase)
  useEffect(() => {
    const before = lastPhase.current
    lastPhase.current = state.phase
    if (state.phase === before && state.phase !== 'feedback') return
    if (state.phase === 'feedback') {
      const step = run.hintStep === 0 ? 1 : run.hintStep
      const line = lineForHint(step, run.seed)
      character.say(line)
      character.react(step >= 3 ? 'point' : 'think')
      play(step >= 4 ? 'feedback.encouragement' : 'feedback.incorrect-answer')
    } else if (state.phase === 'roundComplete') {
      character.react('happy')
      play('feedback.correct-answer')
      announce(celebrateLine(run.seed))
    } else if (state.phase === 'complete') {
      play('feedback.challenge-complete')
    }
  }, [state.phase, state.tries, run.hintStep, run.seed, character, announce, play])

  const last = state.history[state.history.length - 1]
  const status =
    state.phase === 'feedback' ? (
      <FeedbackBurst kind="notYet" caption={lineForHint(run.hintStep === 0 ? 1 : run.hintStep, run.seed)} still={still} />
    ) : state.phase === 'roundComplete' ? (
      <FeedbackBurst kind={last.guided ? 'together' : 'fit'} caption={celebrateLine(run.seed)} glyph={glyph} still={still} />
    ) : null

  return (
    <ActivityFrame
      id={definition.id}
      title={definition.title}
      instruction={definition.instruction}
      round={state.round}
      totalRounds={state.totalRounds}
      canTryDifferent={canTryDifferent(state.tries)}
      canFinishTogether={canFinishTogether(state.tries)}
      onShowMe={() => {
        setDemoRequest((n) => n + 1)
      }}
      onTryDifferent={run.skipRound}
      onTogether={run.finishTogether}
      onExit={onExit}
      headingRef={headingRef}
      status={status}
    >
      <Suspense fallback={<p className="font-ui text-body text-parchment-light">Getting ready…</p>}>
        <View definition={definition} run={run} character={character} announce={announce} still={still} demoRequest={demoRequest} />
      </Suspense>
    </ActivityFrame>
  )
}
