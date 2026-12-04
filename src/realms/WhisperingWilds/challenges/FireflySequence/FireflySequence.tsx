import { useEffect, useMemo, useReducer, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'
import type { SfxEvent } from '@core/types/audio'

import { BOARD_PANEL, boardStyle } from '../../components/boardTheme'
import { Glyph } from '../../components/glyphs'
import { FIREFLY_LINES } from '../../content/lines'
import { WILDS_INK } from '../../content/palette'
import { FIREFLY_GLYPHS, FIREFLY_ROUNDS, initialSequence, isMiss, scheduleLength, sequenceReducer, unusedFireflies, watchSchedule } from './sequence'
import type { FireflyRound } from './sequence'

const NOTES: readonly SfxEvent[] = ['realm.note-1', 'realm.note-2', 'realm.note-3', 'realm.note-4', 'realm.note-5']
/** Fireflies hover at different heights (px offsets). */
const HEIGHTS = [0, -36, 12, -20, 28]

/**
 * The Firefly Sequence (design §6.2): watch the fireflies light in order,
 * then tap them in the same order. No answer is ever timed.
 */
export default function FireflySequence(props: ActivityViewProps) {
  const { run } = props
  const seen = useRef(new Set<string>())
  const round = useMemo(() => pickContent(FIREFLY_ROUNDS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  useEffect(() => {
    seen.current.add(round.id)
  }, [round])
  return <FireflyMeadow key={`${round.id}-${String(run.round)}`} round={round} {...props} />
}

function FireflyMeadow({ round, run, character, announce, still }: ActivityViewProps & { round: FireflyRound }) {
  const play = useRealmAudio()
  const seq = round.sequence
  const [state, dispatch] = useReducer((s: ReturnType<typeof initialSequence>, e: Parameters<typeof sequenceReducer>[2]) => sequenceReducer(seq, s, e), seq, initialSequence)
  const [lit, setLit] = useState<{ firefly: number; step: number } | null>(null)

  // The watch phase: one soft cue at a time, then the child's turn.
  useEffect(() => {
    if (state.mode !== 'watch') return
    announce(FIREFLY_LINES.watch)
    const timers = watchSchedule(seq, state.watchUpTo).flatMap((cue) => [
      setTimeout(() => {
        setLit({ firefly: cue.firefly, step: cue.step })
        play(NOTES[cue.firefly])
        announce(`Firefly ${String(cue.step + 1)}: ${FIREFLY_GLYPHS[cue.firefly]}`)
      }, cue.startMs),
      setTimeout(() => {
        setLit(null)
      }, cue.endMs),
    ])
    timers.push(
      setTimeout(() => {
        dispatch({ type: 'watched' })
        announce(FIREFLY_LINES.yourTurn)
      }, scheduleLength(seq, state.watchUpTo) + 200),
    )
    return () => {
      for (const t of timers) clearTimeout(t)
    }
  }, [state.mode, state.watchUpTo, seq, play, announce])

  useEffect(() => {
    if (state.mode === 'done') run.fit()
  }, [state.mode, run])

  useEffect(() => {
    if (run.hintStep >= 3) character.react('point')
  }, [run.hintStep, character])

  const tap = (firefly: number) => {
    if (state.mode !== 'answer') return
    if (isMiss(seq, state, firefly)) {
      announce(FIREFLY_LINES.replay)
      run.notYet()
    } else {
      play(NOTES[firefly])
      announce(`${String(state.position + 1)}: ${FIREFLY_GLYPHS[firefly]}`)
    }
    dispatch({ type: 'tap', firefly })
  }

  const next = state.mode === 'answer' ? seq[state.position] : undefined
  const away = run.hintStep >= 3 ? unusedFireflies(round).slice(0, 1) : []
  const halo = (i: number) => i === next && (state.pulseNext || run.hintStep >= 2)
  const answered = new Map(seq.slice(0, state.position).map((f, i) => [f, i + 1]))

  return (
    <div
      data-activity-view="firefly-sequence"
      data-round-id={round.id}
      data-mode={state.mode}
      data-wilds-board="fireflies"
      data-still={String(still)}
      style={boardStyle('fireflies')}
      className={`${BOARD_PANEL} max-w-3xl`}
    >
      <ul aria-label="Fireflies" className="flex items-end justify-center gap-space-6 pb-space-3 pt-space-7">
        {Array.from({ length: round.count }, (_, i) => {
          if (away.includes(i)) return null
          const isLit = lit?.firefly === i || answered.has(i)
          const number = lit?.firefly === i ? lit.step + 1 : answered.get(i)
          return (
            <li key={`ff-${String(i)}`} style={{ transform: `translateY(${String(HEIGHTS[i])}px)` }}>
              <button
                type="button"
                data-firefly={i}
                data-lit={String(isLit)}
                data-halo={String(halo(i))}
                aria-disabled={state.mode !== 'answer'}
                aria-label={`Firefly ${String(i + 1)}, ${FIREFLY_GLYPHS[i]}`}
                onClick={() => {
                  tap(i)
                }}
                className="relative flex h-touch-comfortable w-touch-comfortable items-center justify-center rounded-full border-2 bg-night-surface"
              >
                {halo(i) ? <span aria-hidden="true" data-halo-ring="" className="absolute -inset-2 rounded-full border-2 border-dashed border-lantern-amber-light" /> : null}
                <span
                  aria-hidden="true"
                  className={`absolute -inset-3 rounded-full ${still ? '' : 'transition-opacity duration-300'}`}
                  style={{ opacity: isLit ? 1 : 0.2, background: `radial-gradient(closest-side, ${WILDS_INK.gold}, ${WILDS_INK.ember}88 55%, transparent)` }}
                />
                <Glyph name={FIREFLY_GLYPHS[i]} size={28} colour={isLit ? WILDS_INK.night : WILDS_INK.amberLight} className="relative" />
                {number !== undefined ? (
                  <span aria-hidden="true" data-order={number} className="absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 border-lantern-amber-light bg-night-deep font-ui text-body-sm font-bold text-lantern-amber-light">
                    {number}
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={() => {
          dispatch({ type: 'watchAgain' })
        }}
        data-watch-again=""
        className="flex min-h-touch-min min-w-touch-min items-center gap-space-2 rounded-full border-2 border-lantern-amber bg-night-mid px-space-4 font-ui text-body-sm font-semibold text-parchment-light hover:border-lantern-amber-light"
      >
        <Glyph name="star" size={16} />
        {FIREFLY_LINES.watchAgain}
      </button>
    </div>
  )
}
