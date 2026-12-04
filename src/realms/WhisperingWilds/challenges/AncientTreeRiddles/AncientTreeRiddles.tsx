import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { DemoBadge } from '../../components/BoardBits'
import { BOARD_PANEL, boardStyle } from '../../components/boardTheme'
import { RIDDLE_LINES } from '../../content/lines'
import { ObjectArt } from './ObjectArt'
import { RIDDLES, answersOf, chipsFor, clueText, failingClue, fitsRiddle, objectById, reasonFor } from './riddles'
import type { Riddle } from './riddles'
import { TrunkRing } from './TrunkRing'

const DEMO_MS = 2400

/**
 * The Ancient Tree's Riddles (design §6.3): read the clue, examine the forest
 * objects as often as you like, and offer the one that fits. Examining is
 * free; an offering that does not fit comes back with a short reason.
 */
export default function AncientTreeRiddles(props: ActivityViewProps) {
  const { run } = props
  const seen = useRef(new Set<string>())
  const riddle = useMemo(() => pickContent(RIDDLES, run.tier, run.seed, seen.current), [run.tier, run.seed])
  useEffect(() => {
    seen.current.add(riddle.id)
  }, [riddle])
  return <RiddleBoard key={`${riddle.id}-${String(run.round)}`} riddle={riddle} {...props} />
}

function RiddleBoard({ riddle, run, character, announce, demoRequest, still }: ActivityViewProps & { riddle: Riddle }) {
  const play = useRealmAudio()
  const [examined, setExamined] = useState<string | null>(null)
  const [looked, setLooked] = useState<ReadonlySet<string>>(new Set())
  const [reasons, setReasons] = useState<Readonly<Record<string, string>>>({})
  const [focusClue, setFocusClue] = useState(0)
  const [demo, setDemo] = useState(false)
  const done = useRef(false)
  const answer = answersOf(riddle)[0]

  useEffect(() => {
    announce(`The tree says: ${riddle.clues.map(clueText).join(' ')}`)
  }, [riddle, announce])

  useEffect(() => {
    if (run.hintStep >= 3) character.react('point')
  }, [run.hintStep, character])

  useEffect(() => {
    if (demoRequest === 0) return
    setDemo(true)
    const timer = setTimeout(() => {
      setDemo(false)
    }, DEMO_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [demoRequest])

  const examine = (id: string) => {
    const object = objectById(id)
    setExamined(id)
    setLooked((s) => new Set(s).add(id))
    const chips = chipsFor(object, riddle)
    announce(`${object.name}: ${chips.map((c) => `${c.label} ${c.yes ? 'yes' : 'no'}`).join(', ')}`)
  }

  const offer = (id: string) => {
    if (done.current) return
    const object = objectById(id)
    if (fitsRiddle(object, riddle)) {
      done.current = true
      play('realm.wilds.grow')
      run.fit()
      return
    }
    const reason = reasonFor(object, riddle)
    setReasons((r) => ({ ...r, [id]: reason }))
    setFocusClue(failingClue(object, riddle))
    announce(reason)
    run.notYet()
  }

  // Hint step 3: two objects that do not fit fade away.
  const hidden = run.hintStep >= 3 ? riddle.objects.filter((id) => id !== answer.id && !(id in reasons)).slice(0, 2) : []
  const object = examined ? objectById(examined) : null

  return (
    <div
      data-activity-view="ancient-tree-riddles"
      data-riddle={riddle.id}
      data-wilds-board="riddles"
      data-still={String(still)}
      style={boardStyle('riddles')}
      className={`${BOARD_PANEL} max-w-4xl`}
    >
      <div className="flex flex-wrap items-center justify-center gap-space-4">
        <TrunkRing lit={run.round} />
        <ul aria-label="The tree’s clues" className="flex flex-wrap gap-space-2">
          {riddle.clues.map((clue, i) => (
            <li
              key={`clue-${String(i)}`}
              data-clue={i}
              data-pulse={String(run.hintStep >= 2 && i === focusClue)}
              className={`rounded-full border-2 bg-night-surface px-space-4 py-space-2 font-body text-body text-parchment-light ${run.hintStep >= 2 && i === focusClue ? 'border-lantern-amber-light ring-4 ring-moon-purple-light' : 'border-moon-purple'}`}
            >
              {clueText(clue)}
            </li>
          ))}
        </ul>
      </div>
      <ul aria-label="Things on the moss" className="grid grid-cols-3 gap-space-3 sm:grid-cols-6">
        {riddle.objects.map((id) => {
          if (hidden.includes(id)) return null
          const thing = objectById(id)
          return (
            <li key={id}>
              <button
                type="button"
                data-object={id}
                data-looked={String(looked.has(id))}
                aria-pressed={examined === id}
                aria-label={looked.has(id) ? `${thing.name}, looked at` : thing.name}
                onClick={() => {
                  examine(id)
                }}
                className={`relative flex min-h-touch-comfortable min-w-touch-comfortable flex-col items-center gap-space-1 rounded-xl border-2 bg-night-elevated px-space-2 py-space-2 font-ui text-body-sm text-parchment-light ${examined === id ? 'border-lantern-amber-light' : 'border-moon-purple'}`}
              >
                <ObjectArt id={id} />
                <span>{thing.name}</span>
                {looked.has(id) ? <span aria-hidden="true" data-looked-mark="" className="absolute right-1 top-1 h-2 w-2 rounded-full border border-parchment-light" /> : null}
                {demo && id === answer.id ? <DemoBadge step={1} /> : null}
              </button>
            </li>
          )
        })}
      </ul>
      {object ? (
        <section aria-label={`Looking at the ${object.name}`} data-examine-card="" className="flex flex-col items-center gap-space-3 rounded-xl border-2 border-moon-purple bg-night-surface p-space-4">
          <ul className="flex flex-wrap justify-center gap-space-2">
            {chipsFor(object, riddle).map((chip) => (
              <li key={chip.label} data-chip={chip.yes ? 'has' : 'has-not'} className="flex items-center gap-space-1 font-ui text-body-sm text-parchment-light">
                <ChipMark yes={chip.yes} />
                <span>{chip.label}</span>
                <span className="sr-only">{chip.yes ? 'yes' : 'no'}</span>
              </li>
            ))}
          </ul>
          {object.id in reasons ? <p className="max-w-md text-center font-body text-body text-parchment-light">{reasons[object.id]}</p> : null}
          <button
            type="button"
            onClick={() => {
              offer(object.id)
            }}
            className="relative flex min-h-touch-min min-w-touch-min items-center rounded-full border-2 border-lantern-amber-light bg-night-elevated px-space-5 font-ui text-body-sm font-semibold text-parchment-light"
          >
            {RIDDLE_LINES.offer}
            {demo && object.id === answer.id ? <DemoBadge step={2} /> : null}
          </button>
        </section>
      ) : (
        <p className="font-body text-body text-parchment-light">{RIDDLE_LINES.examine}</p>
      )}
    </div>
  )
}

/** Tick-circle for "has", dash-circle for "does not have" (shape, not colour). */
function ChipMark({ yes }: { yes: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4">
      <circle cx="8" cy="8" r="6.5" fill={yes ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" opacity={yes ? 0.3 : 1} />
      {yes ? <path d="M4.5 8.5 7 11l4.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /> : <path d="M5 8h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
    </svg>
  )
}
