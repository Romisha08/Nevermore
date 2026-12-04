import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { SHADOW_LINES as L } from '../../content/lines'
import { THORNVEIL_INK as I } from '../../content/palette'
import { SHADOW_FACTS } from '../../content/science'
import { BOARD_PANEL, CHOICE_CLASS, DEMO_MS, boardStyle, choiceStyle } from '../board'
import { DemoBadge } from '../BoardParts'
import { SHADOW_TARGETS } from './content'
import type { ShadowTarget } from './content'
import { ShadowScene } from './ShadowScene'
import { SHELF, compareShadow, cycleLamp, moveLamp, slide, slideDirection, turnObject } from './rules'
import type { ShadowCompare, ShadowObject, ShadowState } from './rules'

/** The matched outline glows before the round ends. */
export const LOCK_MS = 900

const DESCRIBE: Record<ShadowCompare, string> = { match: L.match, bigger: L.bigger, smaller: L.smaller, shape: L.otherShape, lamp: L.otherPlace }
const ALMOST: Record<Exclude<ShadowCompare, 'match'>, string> = { bigger: L.almostFarther, smaller: L.almostCloser, shape: L.almostShape, lamp: L.almostLamp }
const PROMPT: Record<1 | 2 | 3, string> = { 1: L.promptSize, 2: L.promptShape, 3: L.promptPlace }
const OBJECT_NAME: Record<ShadowObject, string> = { star: 'Star', tree: 'Tree', bird: 'Bird', teapot: 'Teapot', hat: 'Hat' }

/** What the notebook learns from this round (design §6.12). */
function noteFor(item: ShadowTarget, tier: number): string {
  if (tier === 2) return item.start.object === item.target.object ? SHADOW_FACTS.turn : SHADOW_FACTS.shape
  if (tier === 3 && item.start.lamp !== item.target.lamp) return item.target.lamp > item.start.lamp ? SHADOW_FACTS.higher : SHADOW_FACTS.lower
  return item.target.stop < item.start.stop ? SHADOW_FACTS.closer : SHADOW_FACTS.farther
}

/**
 * The Shadow Experiment (design §6.12), in the Curious Plant Laboratory. A lamp at one end of a
 * rail, a linen wall at the other and an object between them; the shadow is drawn live. The child
 * slides the object (arrow keys or buttons), and at higher tiers turns it, picks another from the
 * shelf, or moves the lamp (`L` or buttons). When the shadow fills the dotted outline it locks in.
 * "Check the shadow" asks whether it fits yet, and gives the kind "Almost!" line if not.
 */
export default function ShadowExperiment({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const item = useMemo(() => pickContent(SHADOW_TARGETS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [state, setState] = useState<ShadowState>(item.start)
  const [locked, setLocked] = useState(false)
  const [caption, setCaption] = useState('')
  const [notebook, setNotebook] = useState<string[]>([])
  const [demo, setDemo] = useState(false)
  const tier = run.tier

  useEffect(() => {
    seen.current.add(item.id)
    setState(item.start)
    setLocked(false)
    setCaption('')
    announce(`${DESCRIBE[compareShadow(item.start, item.target)]} ${PROMPT[tier]}`)
  }, [item, tier, announce])

  useEffect(() => {
    if (demoRequest === 0) return
    setDemo(true)
    const t = setTimeout(() => {
      setDemo(false)
    }, DEMO_MS)
    return () => {
      clearTimeout(t)
    }
  }, [demoRequest])

  useEffect(() => {
    if (run.hintStep >= 3) character.react('point')
  }, [run.hintStep, character])

  // The locked outline glows, then the round ends, once (the ref keeps a new `run` from re-arming it).
  const fitRef = useRef(run.fit)
  fitRef.current = run.fit
  useEffect(() => {
    if (!locked) return
    const t = setTimeout(
      () => {
        fitRef.current()
      },
      still ? 0 : LOCK_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [locked, still])

  /** Every move: describe the shadow; when it fills the outline it locks in. */
  const change = (next: ShadowState) => {
    if (locked) return
    setState(next)
    play('realm.pick')
    const c = compareShadow(next, item.target)
    if (c === 'match') {
      setLocked(true)
      const note = noteFor(item, tier)
      setNotebook((n) => (n.includes(note) ? n : [...n, note]))
      setCaption(L.match)
      play('realm.note-3')
      character.react('happy')
      announce(`${L.match} ${note}`)
    } else {
      setCaption('')
      announce(DESCRIBE[c])
    }
  }
  const check = () => {
    if (locked) return
    const c = compareShadow(state, item.target)
    if (c === 'match') return
    setCaption(ALMOST[c])
    announce(`${ALMOST[c]} ${DESCRIBE[c]}`)
    run.notYet()
  }

  // Hints (design §6.12): step 2 arrows show the way; step 3 a ghost of the object at the right spot.
  const dir = slideDirection(state, item.target)
  const arrows = run.hintStep >= 2
  const lampDir = state.lamp === item.target.lamp ? 0 : state.lamp < item.target.lamp ? 1 : -1
  const shapeOk = state.object === item.target.object && state.turn === item.target.turn

  return (
    <div
      data-activity-view="shadow-experiment"
      data-target={item.id}
      data-still={String(still)}
      data-compare={compareShadow(state, item.target)}
      style={boardStyle}
      className={BOARD_PANEL}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLElement && e.target.closest('[data-activity-bar]')) return
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          change(slide(state, -1))
        } else if (e.key === 'ArrowRight') {
          e.preventDefault()
          change(slide(state, 1))
        } else if ((e.key === 'l' || e.key === 'L') && tier === 3) {
          e.preventDefault()
          change(cycleLamp(state))
        }
      }}
    >
      <ShadowScene state={state} target={item.target} matched={locked} flower={tier === 3} ghost={run.hintStep >= 3} still={still} />
      <p data-round-prompt="" className="text-center font-body text-body text-parchment-light">
        {PROMPT[tier]}
      </p>
      <p data-shadow-caption="" className="min-h-[1.5em] text-center font-body text-body text-parchment-light">
        {caption}
      </p>
      <div role="group" aria-label={L.rail} className="flex flex-wrap justify-center gap-space-3">
        <span className="relative">
          <button type="button" data-slide="lamp" aria-disabled={locked} onClick={() => { change(slide(state, -1)) }} className={CHOICE_CLASS} style={choiceStyle(false, arrows && dir === -1)}>
            <span aria-hidden="true">◀</span>
            {L.towardLamp}
          </button>
          {demo && dir === -1 ? <DemoBadge step={1} /> : null}
        </span>
        <span className="relative">
          <button type="button" data-slide="wall" aria-disabled={locked} onClick={() => { change(slide(state, 1)) }} className={CHOICE_CLASS} style={choiceStyle(false, arrows && dir === 1)}>
            <span aria-hidden="true">▶</span>
            {L.towardWall}
          </button>
          {demo && dir === 1 ? <DemoBadge step={1} /> : null}
        </span>
        {tier === 3 ? (
          <>
            <button type="button" data-lamp-move="up" aria-disabled={locked} onClick={() => { change(moveLamp(state, 1)) }} className={CHOICE_CLASS} style={choiceStyle(false, arrows && lampDir === 1)}>
              <span aria-hidden="true">▲</span>
              {L.lampUp}
            </button>
            <button type="button" data-lamp-move="down" aria-disabled={locked} onClick={() => { change(moveLamp(state, -1)) }} className={CHOICE_CLASS} style={choiceStyle(false, arrows && lampDir === -1)}>
              <span aria-hidden="true">▼</span>
              {L.lampDown}
            </button>
          </>
        ) : null}
        {tier === 2 ? (
          <button type="button" data-turn-object="" aria-disabled={locked} onClick={() => { change(turnObject(state)) }} className={CHOICE_CLASS} style={choiceStyle(false, arrows && state.object === item.target.object && !shapeOk)}>
            <span aria-hidden="true">↻</span>
            {L.turn}
          </button>
        ) : null}
        <button type="button" data-check="" aria-disabled={locked} onClick={check} className={CHOICE_CLASS} style={choiceStyle(false)}>
          {L.check}
        </button>
      </div>
      {tier === 2 ? (
        <ul aria-label={L.shelf} className="flex flex-wrap justify-center gap-space-2">
          {SHELF.map((o) => (
            <li key={o} className="relative">
              <button
                type="button"
                data-shelf={o}
                aria-pressed={state.object === o}
                aria-disabled={locked}
                onClick={() => {
                  change({ ...state, object: o })
                }}
                className={CHOICE_CLASS}
                style={choiceStyle(state.object === o, arrows && o === item.target.object && state.object !== o)}
              >
                {OBJECT_NAME[o]}
              </button>
              {demo && o === item.target.object && state.object !== o ? <DemoBadge step={1} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {notebook.length > 0 ? (
        <section aria-label={L.notebook} data-notebook="" className="w-full max-w-md rounded-xl border-2 px-space-4 py-space-2 font-body text-body-sm text-parchment-light" style={{ borderColor: I.gold }}>
          <h3 className="font-ui text-body-sm font-bold">{L.notebook}</h3>
          <ul>
            {notebook.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
