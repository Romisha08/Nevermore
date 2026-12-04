import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'

import { useProgressStore } from '@core/progress/progressStore'
import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { atelierSession } from '../../characters/atelierSession'
import { INVENTION_LINES as L, INVENTION_REACTIONS } from '../../content/lines'
import { HUB_INK as I } from '../../content/palette'
import { BASES, COMPONENTS, INVENTION_NAMES, SNAP_NAMES, SNAP_POINTS } from '../../content/parts'
import type { BaseId, ComponentId, SnapPoint } from '../../content/parts'
import { BaseIcon, InventionArt, PartIcon } from '../../components/art/InventionArt'
import { BOARD_PANEL, CHOICE_CLASS, DEMO_MS, PERFORM_MS, ROW_CLASS, SCENE_CLASS, boardStyle, choiceStyle } from '../board'
import { DemoBadge, WhistleBadge } from '../BoardParts'
import { INVENTION_PROMPTS } from './content'
import { EMPTY_BUILD, REQUIRED_PARTS, VIEW_NAMES, attach, behaviourOf, canActivate, describeInvention, detach, encodeParts, firstEmptySnap, motionFor, partsOf, turnBy } from './rules'
import type { Build } from './rules'

type Phase = 'build' | 'performing' | 'done'

let saveCount = 0

/**
 * The Impossible Invention (design §6.13), at the workbench. Choose a base, put parts on its snap
 * points (choose a part, then a snap point; tap a filled snap point to take its part off), turn
 * the turntable to see every side (buttons or arrow keys), then pull the lever: the invention
 * performs from its own parts. There is no right answer, and every combination is welcome.
 */
export default function ImpossibleInvention({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const item = useMemo(() => pickContent(INVENTION_PROMPTS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [build, setBuild] = useState<Build>(EMPTY_BUILD)
  const [held, setHeld] = useState<ComponentId | null>(null)
  const [turn, setTurn] = useState(0)
  const [phase, setPhase] = useState<Phase>('build')
  const [caption, setCaption] = useState('')
  const [nameIndex, setNameIndex] = useState(0)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [demo, setDemo] = useState(false)
  const required = REQUIRED_PARTS[run.tier]
  const parts = partsOf(build)
  const guided = useRef(false)

  // A fresh prompt and an empty bench each round.
  useEffect(() => {
    seen.current.add(item.id)
    setBuild(EMPTY_BUILD)
    setHeld(null)
    setTurn(0)
    setPhase('build')
    setCaption('')
    setSavedId(null)
    setNameIndex(run.seed % INVENTION_NAMES.length)
    guided.current = false
    announce(`${item.text} ${L.chooseBase}.`)
  }, [item, announce, run.seed])

  useEffect(() => {
    character.say(L.story)
  }, [character])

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

  // Hint step 3: Whistle brings a part to the front of the tray. Step 4: Whistle snaps on parts.
  const suggested = COMPONENTS.find((c) => !parts.includes(c.id))?.id ?? 'wings'
  useEffect(() => {
    if (run.hintStep === 3) {
      character.react('point')
      announce(L.whistleBrings)
    }
    if (run.hintStep === 4 && phase === 'build') {
      guided.current = true
      setBuild((b) => {
        let next: Build = b.base ? b : { ...b, base: 'basket' }
        for (const c of COMPONENTS) {
          if (partsOf(next).length >= required) break
          const snap = firstEmptySnap(next)
          if (snap && !partsOf(next).includes(c.id)) next = attach(next, snap, c.id)
        }
        return next
      })
      setCaption(L.whistleAttaches)
      announce(L.whistleAttaches)
    }
  }, [run.hintStep, character, announce, required, phase])

  // The performance, then the save and next buttons.
  useEffect(() => {
    if (phase !== 'performing') return
    const t = setTimeout(
      () => {
        setPhase('done')
      },
      still ? 0 : PERFORM_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [phase, still])

  const chooseBase = (base: BaseId) => {
    if (phase !== 'build') return
    setBuild((b) => ({ ...b, base }))
    play('realm.place')
    announce(`${BASES.find((x) => x.id === base)?.name ?? ''}. ${L.pickPart}`)
  }

  const pickPart = (part: ComponentId) => {
    if (phase !== 'build') return
    if (!build.base) setBuild((b) => ({ ...b, base: 'basket' }))
    setHeld(part)
    play('realm.pick')
    announce(`${COMPONENTS.find((c) => c.id === part)?.name ?? ''}. ${L.snaps}?`)
  }

  const placeAt = (snap: SnapPoint) => {
    if (phase !== 'build') return
    const existing = build.parts[snap]
    if (held) {
      setBuild((b) => attach(b, snap, held))
      setHeld(null)
      play('realm.atelier.snap')
      setCaption('')
      announce(`${SNAP_NAMES[snap]}: ${COMPONENTS.find((c) => c.id === held)?.name ?? ''}.`)
    } else if (existing) {
      setBuild((b) => detach(b, snap))
      play('realm.pick')
      announce(`${SNAP_NAMES[snap]}: ${L.emptySnap}.`)
    }
  }

  const rotate = (step: 1 | -1) => {
    setTurn((t) => {
      const next = turnBy(t, step)
      announce(`${L.turntable}: ${VIEW_NAMES[next] ?? ''}.`)
      return next
    })
  }

  const pullLever = () => {
    if (phase !== 'build') return
    if (!canActivate(build, run.tier)) {
      setCaption(L.oneMore)
      character.say(L.oneMore)
      announce(L.oneMore)
      play('feedback.incorrect-answer')
      run.notYet()
      return
    }
    const reaction = INVENTION_REACTIONS[behaviourOf(parts).reaction]
    const description = describeInvention(parts)
    setPhase('performing')
    setCaption(description)
    announce(description)
    character.say(reaction)
    character.react('happy')
    play('feedback.correct-answer')
    if (build.base) atelierSession.setLastInvention(build.base, encodeParts(build))
  }

  const save = () => {
    if (!build.base || savedId) return
    saveCount += 1
    const id = `inv-${Date.now().toString(36)}-${String(saveCount)}`
    const ok = useProgressStore.getState().saveCreation({ kind: 'invention', id, base: build.base, parts: encodeParts(build), name: INVENTION_NAMES[nameIndex] ?? INVENTION_NAMES[0] })
    const line = ok ? L.saved : L.shelfFull
    if (ok) setSavedId(id)
    setCaption(line)
    announce(line)
    play('realm.place')
  }

  const next = () => {
    if (phase !== 'done') return
    if (guided.current) run.finishTogether()
    else run.fit()
  }

  const glowSnap = run.hintStep >= 2 || caption === L.oneMore ? firstEmptySnap(build) : null
  const m = motionFor(parts)
  const frames = [0, 2, 4] as const

  return (
    <div
      data-activity-view="impossible-invention"
      data-prompt={item.id}
      data-phase={phase}
      data-parts={parts.length}
      data-turn={turn}
      data-still={String(still)}
      style={boardStyle}
      className={BOARD_PANEL}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLElement && e.target.closest('[data-activity-bar]')) return
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          rotate(-1)
        } else if (e.key === 'ArrowRight') {
          e.preventDefault()
          rotate(1)
        }
      }}
    >
      <p data-round-prompt="" className="text-center font-body text-body text-parchment-light">
        {item.text}
      </p>
      {/* On wide stages the workbench sits beside the choices, so it stays large while building. */}
      <div className="flex w-full flex-col items-center gap-space-3 lg:flex-row lg:items-center">
      <div className="flex w-full flex-col items-center gap-space-2 lg:w-5/12">
      {phase === 'performing' && still ? (
        <div data-performance="frames" className="flex justify-center gap-space-2">
          {frames.map((f, k) => (
            <svg key={f} aria-hidden="true" viewBox="0 0 240 240" className="h-auto w-1/4 min-w-[96px]">
              <text x="12" y="28" fill={I.cream} fontSize="22" fontWeight="700">
                {k + 1}
              </text>
              <g transform={`translate(${String(20 + (m.x[f] ?? 0) * 0.4)} ${String(20 + (m.y[f] ?? 0) * 0.4)}) rotate(${String(m.rotate[f] ?? 0)} 100 100)`}>
                <InventionArt base={build.base ?? 'basket'} parts={build.parts} turn={turn} />
              </g>
            </svg>
          ))}
        </div>
      ) : (
        <svg aria-hidden="true" viewBox="0 -60 400 360" className={SCENE_CLASS} data-workbench-scene="">
          <ellipse cx="200" cy="262" rx="130" ry="22" fill={I.copper} stroke={I.copperDark} strokeWidth="4" />
          <ellipse cx="200" cy="256" rx="110" ry="14" fill={I.copperDark} opacity="0.5" />
          <path d="M340 260 L360 200" stroke={I.moon} strokeWidth="6" strokeLinecap="round" />
          <circle cx="362" cy="194" r="9" fill={phase === 'build' ? I.rose : I.amberLight} />
          {build.base ? (
            <motion.g
              data-invention-preview=""
              initial={false}
              animate={phase === 'performing' ? { x: m.x, y: m.y, rotate: m.rotate, scale: m.scale } : { x: 0, y: 0, rotate: 0, scale: 1 }}
              transition={{ duration: phase === 'performing' ? PERFORM_MS / 1000 : 0.25, ease: 'easeInOut' }}
              style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
            >
              <g transform="translate(100 60)">
                <InventionArt base={build.base} parts={build.parts} turn={turn} active={phase === 'performing' && !still} />
              </g>
            </motion.g>
          ) : null}
        </svg>
      )}
      <p data-invention-caption="" aria-hidden="true" className="min-h-[1.5em] text-center font-body text-body text-parchment-light">
        {caption}
      </p>
      </div>

      <div className="flex w-full flex-col items-center gap-space-3 lg:w-7/12">
      {phase === 'build' ? (
        <>
          <ul aria-label={L.bases} className={ROW_CLASS}>
            {BASES.map((b) => (
              <li key={b.id}>
                <button type="button" data-base-choice={b.id} aria-pressed={build.base === b.id} onClick={() => { chooseBase(b.id) }} className={CHOICE_CLASS} style={choiceStyle(build.base === b.id, !build.base && run.hintStep >= 2)}>
                  <BaseIcon id={b.id} />
                  {b.name}
                </button>
              </li>
            ))}
          </ul>
          <ul aria-label={L.parts} className={ROW_CLASS}>
            {COMPONENTS.map((c, k) => (
              <li key={c.id} className="relative" style={run.hintStep === 3 && c.id === suggested ? { order: -1 } : undefined}>
                <button type="button" data-part-choice={c.id} aria-pressed={held === c.id} onClick={() => { pickPart(c.id) }} className={CHOICE_CLASS} style={choiceStyle(held === c.id, run.hintStep === 3 && c.id === suggested)}>
                  <PartIcon id={c.id} />
                  {c.name}
                </button>
                {run.hintStep === 3 && c.id === suggested ? <WhistleBadge /> : null}
                {demo && k === 0 ? <DemoBadge step={1} /> : null}
              </li>
            ))}
          </ul>
          <ul aria-label={L.snaps} className="grid grid-cols-3 gap-space-2">
            {SNAP_POINTS.map((s) => {
              const part = build.parts[s]
              const name = COMPONENTS.find((c) => c.id === part)?.name
              return (
                <li key={s} className="relative">
                  <button
                    type="button"
                    data-snap={s}
                    data-filled={part ?? ''}
                    aria-label={`${SNAP_NAMES[s]}: ${name ?? L.emptySnap}${part && !held ? `. ${L.remove}` : ''}`}
                    onClick={() => { placeAt(s) }}
                    className={`${CHOICE_CLASS} w-full`}
                    style={choiceStyle(false, held !== null || s === glowSnap)}
                  >
                    <span className="text-body-sm">{SNAP_NAMES[s]}</span>
                    <span aria-hidden="true" className="flex items-center gap-space-1 text-body-sm opacity-80">
                      {part ? <PartIcon id={part} size={24} /> : null}
                      {name ?? L.emptySnap}
                    </span>
                  </button>
                  {demo && s === firstEmptySnap(build) ? <DemoBadge step={2} /> : null}
                </li>
              )
            })}
          </ul>
        </>
      ) : null}

      <div role="group" aria-label={L.turntable} className={ROW_CLASS}>
        <button type="button" data-turn="left" onClick={() => { rotate(-1) }} className={CHOICE_CLASS} style={choiceStyle(false)}>
          <span aria-hidden="true">↺</span>
          {L.turnLeft}
        </button>
        <button type="button" data-turn="right" onClick={() => { rotate(1) }} className={CHOICE_CLASS} style={choiceStyle(false)}>
          <span aria-hidden="true">↻</span>
          {L.turnRight}
        </button>
        {phase === 'build' ? (
          <button type="button" data-lever="" onClick={pullLever} className={CHOICE_CLASS} style={choiceStyle(false, parts.length >= required)}>
            {L.lever}
          </button>
        ) : null}
      </div>

      {phase === 'done' ? (
        <div role="group" aria-label={INVENTION_NAMES[nameIndex]} className={ROW_CLASS}>
          <p className="w-full text-center font-display text-body text-parchment-light">{INVENTION_NAMES[nameIndex]}</p>
          {savedId ? null : (
            <>
              <button type="button" data-another-name="" onClick={() => { setNameIndex((n) => (n + 1) % INVENTION_NAMES.length) }} className={CHOICE_CLASS} style={choiceStyle(false)}>
                {L.anotherName}
              </button>
              <button type="button" data-save="" onClick={save} className={CHOICE_CLASS} style={choiceStyle(false)}>
                {L.save}
              </button>
            </>
          )}
          <button type="button" data-next="" onClick={next} className={CHOICE_CLASS} style={choiceStyle(false, true)}>
            {run.round + 1 >= run.totalRounds ? L.done : L.next}
          </button>
        </div>
      ) : null}
      </div>
      </div>
    </div>
  )
}
