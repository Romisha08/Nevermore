import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

import { useProgressStore } from '@core/progress/progressStore'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'
import type { SavedCreature } from '@core/types/progress'

import { CREATURE_LINES as L } from '../../content/lines'
import type { ColourId } from '../../content/colours'
import { CreatureArt, CreatureThumb } from '../../components/art/CreatureArt'
import { Swatch } from '../../components/art/Pattern'
import { BOARD_PANEL, CHOICE_CLASS, DEMO_MS, ROW_CLASS, SCENE_CLASS, boardStyle, choiceStyle } from '../board'
import { DemoBadge, WhistleBadge } from '../BoardParts'
import { draftMemory } from './draftMemory'
import { EMPTY_DRAFT, FEATURE_NAMES, ROUND_FEATURES, blanks, describeCreature, lookOf, offered, optionName, reactionFor, suggestion } from './rules'
import type { CreatureDraft, Feature } from './rules'

const PROMPTS = [L.round1, L.round2, L.round3, L.round4] as const

let saveCount = 0

/**
 * Design a Peculiar Creature (design §6.14), at the creature pod. One creature over four rounds:
 * body and eyes; ears, wings and a tail (any may be left out); a colour and something to wear;
 * then a name, and "Wake it up!". Every combination is valid; there is nothing to get wrong.
 * Carousels are groups of buttons: Tab moves between them, arrow keys move between choices.
 */
export default function PeculiarCreature({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const [draft, setDraft] = useState<CreatureDraft>(draftMemory.get)
  const [awake, setAwake] = useState(false)
  const [saved, setSaved] = useState<string | null>(null)
  const [react, setReact] = useState<{ kind: 'giggle' | 'spin'; n: number } | null>(null)
  const [gaze, setGaze] = useState({ x: 0, y: 0 })
  const [caption, setCaption] = useState('')
  const [demo, setDemo] = useState(false)
  const guided = useRef(false)
  const round = Math.min(run.round, ROUND_FEATURES.length - 1)
  const features = ROUND_FEATURES[round] ?? []
  const creations = useProgressStore((s) => s.creations)
  const shelf = creations.filter((c): c is SavedCreature => c.kind === 'creature')

  useEffect(() => {
    draftMemory.set(draft)
  }, [draft])

  useEffect(() => {
    character.say(L.story)
  }, [character])

  useEffect(() => {
    guided.current = false
    setCaption('')
    announce(PROMPTS[round] ?? '')
  }, [round, run.seed, announce])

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

  const empty = blanks(draft, round)
  const firstBlank = empty[0] ?? null

  // Hints (design §6.14): step 2 the blank carousel glows; step 3 Whistle brings a suggestion;
  // step 4 Whistle picks one for the child to accept.
  useEffect(() => {
    if (run.hintStep === 3) {
      character.react('point')
      announce(L.whistleSuggests)
    }
    if (run.hintStep === 4 && !awake) {
      guided.current = true
      setDraft((d) => {
        const next = { ...d }
        for (const f of blanks(d, round)) next[f] = suggestion(f, run.tier, run.seed)
        return next
      })
      setCaption(L.whistlePicks)
      announce(L.whistlePicks)
    }
  }, [run.hintStep, run.tier, run.seed, round, character, announce, awake])

  const choose = (feature: Feature, id: string) => {
    if (awake) return
    setDraft((d) => ({ ...d, [feature]: id }))
    play('realm.pick')
    announce(`${FEATURE_NAMES[feature]}: ${optionName(feature, id)}`)
    const line = reactionFor(feature, id)
    if (line) {
      character.say(line)
      character.react('happy')
    }
  }

  const nextRound = () => {
    if (empty.length > 0) {
      setCaption(L.oneMore)
      character.say(L.oneMore)
      announce(L.oneMore)
      run.notYet()
      return
    }
    play('realm.place')
    if (guided.current) run.finishTogether()
    else run.fit()
  }

  const wake = () => {
    if (empty.length > 0) {
      nextRound()
      return
    }
    setAwake(true)
    play('feedback.correct-answer')
    character.react('celebrate')
    const look = lookOf(draft)
    saveCount += 1
    const id = `cre-${Date.now().toString(36)}-${String(saveCount)}`
    const ok = useProgressStore.getState().saveCreation({ kind: 'creature', id, ...look })
    if (ok) setSaved(id)
    const line = ok ? L.saved : L.shelfFull
    setCaption(line)
    announce(`${describeCreature(draft)} ${line}`)
    character.say(line)
  }

  const sendOff = () => {
    draftMemory.set(EMPTY_DRAFT)
    if (guided.current) run.finishTogether()
    else run.fit()
  }

  const poke = () => {
    setReact((r) => ({ kind: 'giggle', n: (r?.n ?? 0) + 1 }))
    play('realm.note-2')
    setCaption(L.giggle)
    announce(L.giggle)
  }

  const spin = () => {
    setReact((r) => ({ kind: 'spin', n: (r?.n ?? 0) + 1 }))
    play('realm.note-4')
    setCaption(L.spin)
    announce(L.spin)
  }

  const follow = (e: PointerEvent<SVGSVGElement>) => {
    if (!awake) return
    const r = e.currentTarget.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) return
    const x = ((e.clientX - r.left) / r.width) * 2 - 1
    const y = ((e.clientY - r.top) / r.height) * 2 - 1
    setGaze({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) })
  }

  /** Arrow keys move between the choices of one carousel. */
  const carouselKeys = (feature: Feature, ids: readonly string[]) => (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    e.stopPropagation()
    const current = draft[feature]
    const at = current ? ids.indexOf(current) : -1
    const step = e.key === 'ArrowRight' ? 1 : -1
    const next = ids[(at + step + ids.length) % ids.length] ?? ids[0]
    if (!next) return
    choose(feature, next)
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-option="${next}"]`)?.focus()
  }

  const look = lookOf(draft)
  const description = describeCreature(draft)

  return (
    <div data-activity-view="peculiar-creature" data-round={round} data-awake={String(awake)} data-still={String(still)} style={boardStyle} className={BOARD_PANEL}>
      <p data-round-prompt="" className="text-center font-body text-body text-parchment-light">
        {PROMPTS[round]}
      </p>
      {/* On wide stages the creature sits beside the choices, so it stays large while it grows. */}
      <div className="flex w-full flex-col items-center gap-space-3 lg:flex-row lg:items-center">
      <div className="flex w-full flex-col items-center gap-space-2 lg:w-5/12">
      <svg aria-hidden="true" viewBox="0 0 200 200" className={SCENE_CLASS} data-creature-scene="" onPointerMove={follow}>
        <rect x="40" y="176" width="120" height="14" rx="5" fill="currentColor" opacity="0.15" />
        {draft.body || awake ? <CreatureArt look={look} awake={awake || round < 3} gaze={gaze} react={react} still={still} /> : null}
      </svg>
      <p data-creature-description="" className="text-center font-body text-body-sm text-parchment-light">
        {description}
      </p>
      <p data-creature-caption="" aria-hidden="true" className="min-h-[1.5em] text-center font-body text-body text-parchment-light">
        {caption}
      </p>
      </div>

      <div className="flex w-full flex-col items-center gap-space-3 lg:w-7/12">
      {awake ? (
        <>
          <div role="group" aria-label={look.name} className={ROW_CLASS}>
            <button type="button" data-poke="" onClick={poke} className={CHOICE_CLASS} style={choiceStyle(false)}>
              {L.poke}
            </button>
            <button type="button" data-creature-name="" onClick={spin} className={CHOICE_CLASS} style={choiceStyle(false)}>
              {look.name}
            </button>
            <button type="button" data-send-off="" onClick={sendOff} className={CHOICE_CLASS} style={choiceStyle(false, true)}>
              {L.done}
            </button>
          </div>
          {shelf.length > 0 ? (
            <section aria-label={L.shelf} data-creature-shelf="" className="w-full">
              <h3 className="text-center font-ui text-body-sm font-bold text-parchment-light">{L.shelf}</h3>
              <ul className={ROW_CLASS}>
                {shelf.map((c) => (
                  <li key={c.id} className="flex flex-col items-center gap-space-1">
                    <CreatureThumb look={lookOf(c)} size={56} />
                    <span className="font-ui text-body-sm text-parchment-light">{c.name}</span>
                    {c.id === saved ? null : (
                      <button type="button" data-shelf-remove={c.id} aria-label={`${L.remove}: ${c.name}`} onClick={() => { useProgressStore.getState().deleteCreation(c.id) }} className={CHOICE_CLASS} style={choiceStyle(false)}>
                        {L.remove}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <>
          {features.map((feature) => {
            const options = offered(feature, run.tier, run.seed)
            const ids = options.map((o) => o.id)
            const glow = (run.hintStep >= 2 || caption === L.oneMore) && feature === firstBlank
            const hint = run.hintStep === 3 && feature === firstBlank ? suggestion(feature, run.tier, run.seed) : null
            return (
              <section key={feature} className="w-full" data-carousel={feature} data-glow={String(glow)}>
                <h3 className="text-center font-ui text-body-sm font-bold text-parchment-light">{FEATURE_NAMES[feature]}</h3>
                <ul aria-label={FEATURE_NAMES[feature]} className={ROW_CLASS} onKeyDown={carouselKeys(feature, ids)}>
                  {options.map((o, k) => (
                    <li key={o.id} className="relative">
                      <button type="button" data-option={o.id} aria-pressed={draft[feature] === o.id} onClick={() => { choose(feature, o.id) }} className={CHOICE_CLASS} style={choiceStyle(draft[feature] === o.id, glow || hint === o.id)}>
                        {feature === 'colour' ? <Swatch colour={o.id as ColourId} uid={`${feature}-${String(k)}`} /> : null}
                        {/* A little picture of the creature with this choice, for children who cannot read yet. */}
                        {feature !== 'colour' && feature !== 'name' ? <CreatureThumb look={lookOf({ ...draft, [feature]: o.id })} size={44} /> : null}
                        {o.name}
                      </button>
                      {hint === o.id ? <WhistleBadge /> : null}
                      {demo && k === 0 && feature === features[0] ? <DemoBadge step={1} /> : null}
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
          <div className={ROW_CLASS}>
            <span className="relative">
              <button type="button" data-creature-next="" onClick={round === 3 ? wake : nextRound} className={CHOICE_CLASS} style={choiceStyle(false, empty.length === 0)}>
                {round === 3 ? L.wake : L.next}
              </button>
              {demo ? <DemoBadge step={2} /> : null}
            </span>
          </div>
        </>
      )}
      </div>
      </div>
    </div>
  )
}
