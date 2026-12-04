import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { nameOf } from '../../characters/cast'
import { VillagerFigure } from '../../characters/VillagerFigure'
import { SHOES_LINES as L, hasASide, shoesOf } from '../../content/lines'
import { HEARTH_INK as I } from '../../content/palette'
import { BOARD_PANEL, CAPTION_CLASS, CHOICE_CLASS, DEMO_MS, SCENE_CLASS, WATCH_MS, boardStyle, choiceStyle, pulse } from '../board'
import { DemoBadge } from '../BoardParts'
import { SHOES_SITUATIONS } from './content'
import { START, canRespond, nextSide, roundDone, sideOf, visited } from './rules'
import type { ShoesProgress, SideKey } from './rules'

const SIDES: readonly SideKey[] = ['a', 'b']

/**
 * Walk in Their Shoes (design §6.17). A small moment plays out in three pictures. The child steps
 * into each character's glowing shoes in turn and picks what that character might feel or think;
 * every choice is welcome. Then they choose one kind response and watch it play out. Nothing is
 * ever judged, and there is no "not yet" here.
 */
export default function WalkInTheirShoes({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const situation = useMemo(() => pickContent(SHOES_SITUATIONS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [progress, setProgress] = useState<ShoesProgress>(START)
  const [inShoes, setInShoes] = useState<SideKey | null>(null)
  const [caption, setCaption] = useState('')
  const [demo, setDemo] = useState(false)

  useEffect(() => {
    seen.current.add(situation.id)
    setProgress(START)
    setInShoes(null)
    const line = situation.strip.join(' ')
    setCaption(line)
    announce(line)
  }, [situation, announce])

  useEffect(() => {
    if (demoRequest === 0) return
    setDemo(true)
    character.react('point')
    const t = setTimeout(() => {
      setDemo(false)
    }, DEMO_MS)
    return () => {
      clearTimeout(t)
    }
  }, [demoRequest, character])

  // The round ends once one kind response has played out (no wait under Still scene).
  const fitRef = useRef(run.fit)
  fitRef.current = run.fit
  const done = roundDone(progress)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(
      () => {
        fitRef.current()
      },
      still ? 0 : WATCH_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [done, still])

  const stepIn = (key: SideKey) => {
    const side = sideOf(situation, key)
    setInShoes(key)
    play('realm.pick')
    character.look({ x: key === 'a' ? 760 : 1080, y: 640 })
    const line = `${shoesOf(nameOf(side.villager))}. ${side.sees} ${L.thinkPrompt}`
    setCaption(side.sees)
    announce(line)
  }

  const think = (key: SideKey, index: number) => {
    const side = sideOf(situation, key)
    const next: ShoesProgress = { ...progress, thought: { ...progress.thought, [key]: index } }
    setProgress(next)
    const thought = side.thoughts[index]
    const other = nextSide(next)
    // A nudge toward the other side is a prompt, never a "not yet" (design §6.17).
    const line = other ? `${thought.text} ${hasASide(nameOf(sideOf(situation, other).villager))}` : `${thought.text} ${L.responsePrompt}`
    setCaption(line)
    announce(line)
    if (other) setInShoes(null)
  }

  const respond = (id: string) => {
    if (!canRespond(progress) || progress.response) return
    const r = situation.responses.find((x) => x.id === id)
    if (!r) return
    setProgress({ ...progress, response: id })
    play('realm.hearth.glow')
    character.react('happy')
    setCaption(r.outcome)
    announce(r.outcome)
  }

  const nudge = nextSide(progress)
  const current = inShoes ? sideOf(situation, inShoes) : null
  /** In the third picture each face shows the thought the child chose for them. */
  const faceOf = (key: SideKey) => {
    const index = progress.thought[key]
    return index === undefined ? 'calm' : sideOf(situation, key).thoughts[index].feeling
  }
  return (
    <div data-activity-view="walk-in-their-shoes" data-situation={situation.id} data-still={String(still)} style={boardStyle} className={BOARD_PANEL}>
      <ol aria-label={L.strip} className="grid w-full grid-cols-3 gap-space-2">
        {situation.strip.map((text, i) => (
          <li key={`pic-${String(i)}`} className="flex flex-col items-center gap-space-1 rounded-xl p-space-2" style={{ background: I.duskDeep }}>
            <svg viewBox="0 0 200 110" aria-hidden="true" className={SCENE_CLASS}>
              <rect width="200" height="110" rx="10" fill={I.dusk} />
              <VillagerFigure id={situation.a.villager} x={70} y={104} scale={0.5} expression={i === 2 ? faceOf('a') : 'calm'} still={still} />
              <VillagerFigure id={situation.b.villager} x={130} y={104} scale={0.5} expression={i === 2 ? faceOf('b') : 'calm'} flip still={still} />
            </svg>
            <span className="text-center font-body text-body-sm text-parchment-light">{text}</span>
          </li>
        ))}
      </ol>
      <div role="group" aria-label={L.shoes} className="flex flex-wrap justify-center gap-space-3">
        {SIDES.map((key) => {
          const side = sideOf(situation, key)
          const glowing = (run.hintStep >= 2 || demo) && nudge === key
          return (
            <button
              key={key}
              type="button"
              data-shoes={key}
              data-visited={String(visited(progress, key))}
              aria-pressed={inShoes === key}
              onClick={() => {
                stepIn(key)
              }}
              className={CHOICE_CLASS}
              style={{ ...choiceStyle(inShoes === key, glowing), ...pulse(still, glowing) }}
            >
              <ShoesIcon />
              {`${L.stepIn} ${shoesOf(nameOf(side.villager))}`}
              {demo && nudge === key ? <DemoBadge step={1} /> : null}
            </button>
          )
        })}
      </div>
      <p data-shoes-caption="" className={CAPTION_CLASS}>
        {caption}
      </p>
      {current && inShoes ? (
        <ul aria-label={L.thoughts} className="flex flex-wrap justify-center gap-space-2">
          {current.thoughts.map((t, i) => (
            <li key={`thought-${String(i)}`}>
              <button
                type="button"
                data-thought={i}
                onClick={() => {
                  think(inShoes, i)
                }}
                className={CHOICE_CLASS}
                style={choiceStyle(progress.thought[inShoes] === i)}
              >
                {t.text}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {canRespond(progress) ? (
        <ul aria-label={L.responses} className="flex flex-wrap justify-center gap-space-2">
          {situation.responses.map((r, i) => (
            <li key={r.id}>
              <button
                type="button"
                data-response={r.id}
                disabled={progress.response !== null}
                onClick={() => {
                  respond(r.id)
                }}
                className={CHOICE_CLASS}
                style={choiceStyle(progress.response === r.id, (run.hintStep >= 3 || demo) && i === 0)}
              >
                {r.text}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

/** A pair of glowing shoes. */
function ShoesIcon() {
  return (
    <svg aria-hidden="true" width="40" height="22" viewBox="0 0 40 22">
      <ellipse cx="20" cy="12" rx="19" ry="9" fill={I.glow} opacity="0.35" />
      <path d="M4 16 C4 8 10 6 12 10 C14 13 18 14 18 16 Z M22 16 C22 8 28 6 30 10 C32 13 36 14 36 16 Z" fill={I.candle} stroke={I.timber} strokeWidth="1.2" />
    </svg>
  )
}
