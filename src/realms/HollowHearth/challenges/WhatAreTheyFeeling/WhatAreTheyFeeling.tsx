import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'
import type { Emotion } from '@ui/ExpressionRig'

import { nameOf } from '../../characters/cast'
import { VillagerFigure } from '../../characters/VillagerFigure'
import { FEELINGS } from '../../content/feelings'
import { FEELING_LINES as L, couldBe } from '../../content/lines'
import { HEARTH_INK as I } from '../../content/palette'
import { BOARD_PANEL, CAPTION_CLASS, CHOICE_CLASS, DEMO_MS, SCENE_CLASS, boardStyle, choiceStyle, pulse } from '../board'
import { DemoBadge, FeelingFace, HeartLantern } from '../BoardParts'
import { FEELING_SCENES } from './content'
import { LOOK_SPOTS, explanationFor, guidedFeeling, tokensAt } from './rules'
import type { LookSpot } from './rules'

/** Where each "look closer" spot zooms on the window scene. */
const ZOOM: Record<LookSpot, string> = { face: 'scale(1.6) translate(0, 18%)', body: 'scale(1.3) translate(0, -4%)', situation: 'scale(1)' }

/**
 * What Are They Feeling? (design §6.16). A villager appears in a window-framed moment. The child
 * can look closer at the face, the body and the situation, then places a feeling on the heart-
 * lantern. Any feeling the moment supports fits, with the villager's own explanation; a less likely
 * one gets Tobias's gentle question. "I'm not sure" is always welcome.
 */
export default function WhatAreTheyFeeling({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const scene = useMemo(() => pickContent(FEELING_SCENES, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [zoom, setZoom] = useState<LookSpot | null>(null)
  const [heart, setHeart] = useState<Emotion | null>(null)
  const [caption, setCaption] = useState('')
  const [asking, setAsking] = useState(false)
  const [demo, setDemo] = useState(false)
  const name = nameOf(scene.villager)

  useEffect(() => {
    seen.current.add(scene.id)
    setZoom(null)
    setHeart(null)
    setAsking(false)
    setCaption(scene.description)
    announce(scene.description)
  }, [scene, announce])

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

  // Hint steps (design §6.16): 2 the spots pulse; 3 Tobias points at the face; 4 he shows the clue.
  useEffect(() => {
    if (run.hintStep >= 3) {
      character.react('point')
      setZoom('face')
    }
  }, [run.hintStep, character])

  const look = (spot: LookSpot) => {
    setZoom(spot)
    const line = scene.looks[spot]
    setCaption(line)
    announce(line)
  }

  const choose = (feeling: Emotion) => {
    if (asking) return
    const why = explanationFor(scene, feeling)
    if (why) {
      setHeart(feeling)
      setAsking(true)
      play('realm.hearth.glow')
      const line = `${name}: ${why}`
      setCaption(line)
      announce(`${FEELINGS[feeling].name}. ${line}`)
    } else {
      const line = couldBe(name)
      setCaption(line)
      announce(line)
      run.notYet()
    }
  }

  const unsure = () => {
    setZoom('face')
    setCaption(L.unsureReply)
    announce(`${L.unsureReply} ${scene.looks.face}`)
  }

  const tokens = tokensAt(scene, run.hintStep)
  const guided = guidedFeeling(scene)
  return (
    <div data-activity-view="what-are-they-feeling" data-scene={scene.id} data-still={String(still)} style={boardStyle} className={BOARD_PANEL}>
      <div className="relative w-full overflow-hidden rounded-2xl" data-zoom={zoom ?? ''}>
        <svg viewBox="0 0 800 260" aria-hidden="true" className={SCENE_CLASS}>
          <rect width="800" height="260" fill={I.duskDeep} />
          <rect x="230" y="10" width="340" height="240" rx="18" fill={I.dusk} stroke={I.timberLight} strokeWidth="10" />
          <path d="M400 10 V250 M230 130 H570" stroke={I.timberLight} strokeWidth="5" opacity="0.5" />
          <g style={{ transformBox: 'view-box', transformOrigin: '400px 120px', transform: ZOOM[zoom ?? 'situation'], transition: still ? 'none' : 'transform 0.5s ease-in-out' }}>
            <VillagerFigure id={scene.villager} x={400} y={240} scale={1.25} expression={scene.expression} still={still} />
          </g>
        </svg>
        <p className="sr-only">{scene.description}</p>
      </div>
      <div role="group" aria-label={L.look} className="flex flex-wrap justify-center gap-space-2">
        {LOOK_SPOTS.map((spot, i) => (
          <button
            key={spot}
            type="button"
            data-look={spot}
            onClick={() => {
              look(spot)
            }}
            className={CHOICE_CLASS}
            style={{ ...choiceStyle(zoom === spot, run.hintStep >= 2 || (demo && spot === 'face')), ...pulse(still, run.hintStep === 2 && i === run.round % 3) }}
          >
            {`${L.look}: ${L[spot]}`}
            {demo && spot === 'face' ? <DemoBadge step={1} /> : null}
          </button>
        ))}
      </div>
      <p data-feeling-caption="" className={CAPTION_CLASS}>
        {caption}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-space-3">
        <HeartLantern feeling={heart} />
        <ul aria-label={L.tokens} className="flex flex-wrap justify-center gap-space-2">
          {tokens.map((t) => (
            <li key={t}>
              <button
                type="button"
                data-token={t}
                disabled={asking}
                onClick={() => {
                  choose(t)
                }}
                className={CHOICE_CLASS}
                style={choiceStyle(heart === t, (run.hintStep >= 4 || demo) && t === guided)}
              >
                <FeelingFace feeling={t} />
                {FEELINGS[t].name}
                {demo && t === guided ? <DemoBadge step={2} /> : null}
              </button>
            </li>
          ))}
          <li>
            <button type="button" data-token="unsure" disabled={asking} onClick={unsure} className={CHOICE_CLASS} style={choiceStyle(false)}>
              {L.unsure}
            </button>
          </li>
        </ul>
      </div>
      {asking ? (
        <div role="group" aria-label={L.another} className="flex flex-wrap items-center justify-center gap-space-2">
          <p className="font-body text-body text-parchment-light">{L.another}</p>
          <button
            type="button"
            data-another="yes"
            onClick={() => {
              setAsking(false)
              setCaption(scene.description)
            }}
            className={CHOICE_CLASS}
            style={choiceStyle(false)}
          >
            {L.anotherYes}
          </button>
          <button type="button" data-another="no" onClick={run.fit} className={CHOICE_CLASS} style={choiceStyle(false, true)}>
            {L.carryOn}
          </button>
        </div>
      ) : null}
    </div>
  )
}
