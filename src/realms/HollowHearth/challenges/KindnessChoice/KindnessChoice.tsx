import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { nameOf } from '../../characters/cast'
import { VillagerFigure } from '../../characters/VillagerFigure'
import { KINDNESS_LINES as L, hearFriend } from '../../content/lines'
import { HEARTH_INK as I } from '../../content/palette'
import { BOARD_PANEL, CAPTION_CLASS, CHOICE_CLASS, DEMO_MS, WATCH_MS, boardStyle, choiceStyle, pulse } from '../board'
import { DemoBadge } from '../BoardParts'
import { KINDNESS_PROBLEMS } from './content'
import type { KindWay } from './content'
import { START, asksForAnother, kindnessDone, responsesShown } from './rules'
import type { KindnessProgress } from './rules'

/**
 * The Kindness Choice (design §6.18). A small village problem: the child taps each friend to hear
 * how they feel, then picks a kind response lantern and watches the gentle outcome. Trying another
 * way is always welcome; at tier 3 the first idea helps a little and a second completes it. Every
 * response is kind, and none is ever called the best one.
 */
export default function KindnessChoice({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const problem = useMemo(() => pickContent(KINDNESS_PROBLEMS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [progress, setProgress] = useState<KindnessProgress>(START)
  const [caption, setCaption] = useState('')
  const [demo, setDemo] = useState(false)
  const [glow, setGlow] = useState(0)

  useEffect(() => {
    seen.current.add(problem.id)
    setProgress(START)
    setGlow(0)
    const line = `${problem.description} ${L.tapPrompt}`
    setCaption(line)
    announce(line)
  }, [problem, announce])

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

  const fitRef = useRef(run.fit)
  fitRef.current = run.fit
  const done = kindnessDone(problem, progress)
  const [carryOn, setCarryOn] = useState(false)
  useEffect(() => {
    setCarryOn(false)
  }, [problem])
  useEffect(() => {
    if (!carryOn) return
    const t = setTimeout(
      () => {
        fitRef.current()
      },
      still ? 0 : WATCH_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [carryOn, still])

  const hear = (index: number) => {
    const f = problem.friends[index]
    setProgress((p) => (p.heard.includes(index) ? p : { ...p, heard: [...p.heard, index] }))
    play('realm.pick')
    const line = `${nameOf(f.villager)}: ${f.line}`
    setCaption(responsesShown(progress) ? line : `${line} ${L.choosePrompt}`)
    announce(line)
  }

  const choose = (index: number) => {
    const r = problem.responses[index]
    const next = { ...progress, watched: progress.watched.includes(index) ? progress.watched : [...progress.watched, index] }
    setProgress(next)
    setGlow((g) => g + 1)
    play('realm.hearth.glow')
    character.react('happy')
    const line = asksForAnother(problem, next) ? `${r.outcome} ${L.anotherPrompt}` : r.outcome
    setCaption(line)
    announce(line)
  }

  return (
    <div data-activity-view="kindness-choice" data-problem={problem.id} data-still={String(still)} style={boardStyle} className={BOARD_PANEL}>
      <div className="relative w-full overflow-hidden rounded-2xl" data-warmth={glow}>
        <svg viewBox="0 0 800 220" aria-hidden="true" className="block h-auto max-h-[34vh] w-full">
          <rect width="800" height="220" fill={I.duskDeep} />
          <ellipse cx="400" cy="200" rx="380" ry="40" fill={I.stoneDark} />
          <circle cx="400" cy="90" r={120 + glow * 30} fill={I.glow} opacity={Math.min(0.12 + glow * 0.08, 0.36)} />
          {problem.friends.map((f, i) => (
            <VillagerFigure key={f.villager} id={f.villager} x={220 + i * (360 / Math.max(problem.friends.length - 1, 1))} y={205} scale={0.95} expression={progress.watched.length > 0 ? 'happy' : 'calm'} flip={i > 0} still={still} />
          ))}
        </svg>
        <p className="sr-only">{problem.description}</p>
      </div>
      <ul aria-label={L.friends} className="flex flex-wrap justify-center gap-space-2">
        {problem.friends.map((f, i) => {
          const hint = (run.hintStep >= 2 || demo) && !progress.heard.includes(i)
          return (
            <li key={f.villager}>
              <button
                type="button"
                data-friend={f.villager}
                data-heard={String(progress.heard.includes(i))}
                onClick={() => {
                  hear(i)
                }}
                className={CHOICE_CLASS}
                style={{ ...choiceStyle(progress.heard.includes(i), hint), ...pulse(still, hint) }}
              >
                {hearFriend(nameOf(f.villager))}
                {demo && i === 0 ? <DemoBadge step={1} /> : null}
              </button>
            </li>
          )
        })}
      </ul>
      <p data-kindness-caption="" className={CAPTION_CLASS}>
        {caption}
      </p>
      {responsesShown(progress) ? (
        <ul aria-label={L.lanterns} className="flex flex-wrap justify-center gap-space-2">
          {problem.responses.map((r, i) => (
            <li key={r.way}>
              <button
                type="button"
                data-response={r.way}
                disabled={carryOn}
                onClick={() => {
                  choose(i)
                }}
                className={CHOICE_CLASS}
                style={choiceStyle(progress.watched.includes(i), (run.hintStep >= 3 || demo) && i === 0 && progress.watched.length === 0)}
              >
                <WayPictogram way={r.way} />
                {r.text}
                {demo && i === 0 ? <DemoBadge step={2} /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {done ? (
        <div className="flex flex-wrap justify-center gap-space-2">
          <button
            type="button"
            data-try-another=""
            disabled={carryOn}
            onClick={() => {
              setCaption(L.choosePrompt)
            }}
            className={CHOICE_CLASS}
            style={choiceStyle(false)}
          >
            {L.tryAnother}
          </button>
          <button
            type="button"
            data-carry-on=""
            disabled={carryOn}
            onClick={() => {
              setCarryOn(true)
            }}
            className={CHOICE_CLASS}
            style={choiceStyle(false, true)}
          >
            {L.carryOn}
          </button>
        </div>
      ) : null}
    </div>
  )
}

/** A pictogram for each kind way, so a response is text plus a picture (design §6.18). */
function WayPictogram({ way }: { way: KindWay }) {
  const c = I.candle
  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" data-way={way}>
      {way === 'listen' ? <path d="M9 20 C4 16 6 5 13 5 C20 5 21 12 17 15 C15 16 15 19 13 20" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" /> : null}
      {way === 'ask' ? <path d="M9 9 C9 4 18 4 18 9 C18 12 13 12 13 16 M13 20 V21" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" /> : null}
      {way === 'share' ? <path d="M4 14 A9 9 0 0 1 22 14 Z M13 5 V14" fill="none" stroke={c} strokeWidth="2" /> : null}
      {way === 'help' ? <path d="M6 14 L11 19 L20 8" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {way === 'invite' ? <path d="M4 13 H18 M13 8 L18 13 L13 18 M21 6 V20" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" /> : null}
      {way === 'turns' ? <path d="M6 10 A7 7 0 0 1 20 10 M20 10 L17 8 M20 16 A7 7 0 0 1 6 16 M6 16 L9 18" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" /> : null}
    </svg>
  )
}
