import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { MOONFLOWER_LINES as L, PLANT_STATES } from '../../content/lines'
import { THORNVEIL_INK as I } from '../../content/palette'
import { LIGHT_FACT, NEEDS, SOILS, WATERS } from '../../content/science'
import type { NeedId, SoilId, WaterId } from '../../content/science'
import { BOARD_PANEL, CHOICE_CLASS, DEMO_MS, boardStyle, bobOnce, choiceStyle } from '../board'
import { DemoBadge, NeedGlyph } from '../BoardParts'
import { MOONFLOWER_SETS } from './content'
import { MoonflowerScene } from './MoonflowerScene'
import { beamOnLeaves, careFits, growthState, leanToward, mirrorDirection, needLevels, roundKind, soilSuits, strayChoices, turnMirror, waterSuits } from './rules'
import type { MoonflowerRound } from './rules'

/** The plant grows for a moment before the round ends. */
export const GROW_MS = 900
/** A kind droop or a wandering root shows this long, then recovers. */
export const RECOVER_MS = 1200

const NEED_OF_ROUND: Record<Exclude<MoonflowerRound, 'care'>, NeedId> = { soil: 'soil', water: 'water', light: 'light' }
const PROMPT: Record<MoonflowerRound, string> = { soil: L.promptSoil, water: L.promptWater, light: L.promptLight, care: L.promptCare }
const LEVEL_WORD = { 0: 'dim', 0.5: 'half-lit', 1: 'lit' } as const
const DROPS: Record<WaterId, number> = { drop: 1, sprinkle: 2, cup: 3, splash: 5, bucket: 7 }

/**
 * Grow the Moonflower (design §6.10), at the Ancient Seed Vault. Round 1 picks a ground, round 2
 * an amount of water, round 3 turns the moon mirror until the beam reaches the leaves, and round 4
 * restores the one need that is dim. Every choice is a button (tap, click or Enter); the mirror
 * also turns with the arrow keys. A choice that does not suit gets a kind reaction and its reason,
 * and the plant recovers: it never gets smaller.
 */
export default function GrowTheMoonflower({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const set = useMemo(() => pickContent(MOONFLOWER_SETS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const kind = roundKind(run.round)
  const [fitted, setFitted] = useState(false)
  const [removed, setRemoved] = useState<SoilId[]>([])
  const [soil, setSoil] = useState<SoilId | null>(null)
  const [unhappy, setUnhappy] = useState(false)
  const [droop, setDroop] = useState(false)
  const [bobbing, setBobbing] = useState<string | null>(null)
  const [mirror, setMirror] = useState(set.mirrorStart)
  const [waterKey, setWaterKey] = useState(0)
  const [demo, setDemo] = useState(false)
  /** The visible caption (design §6.10): the kind line and the reason, or what grew. */
  const [caption, setCaption] = useState('')
  const state = growthState(run.round, fitted)

  // A new round: reset, then say where the plant is and what to do.
  useEffect(() => {
    seen.current.add(set.id)
    setFitted(false)
    setRemoved([])
    setSoil(run.round === 0 ? null : 'rich-soil')
    setUnhappy(false)
    setDroop(false)
    setMirror(set.mirrorStart)
    setWaterKey(0)
    setCaption('')
    announce(`${PLANT_STATES[growthState(run.round, false)]} ${PROMPT[roundKind(run.round)]}`)
  }, [set, run.round, announce])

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

  // A kind reaction recovers after a moment; the ground that did not suit leaves the bed.
  useEffect(() => {
    if (!unhappy && !droop) return
    const t = setTimeout(
      () => {
        setUnhappy(false)
        setDroop(false)
        setBobbing(null)
        if (run.round === 0) setSoil(null)
      },
      still ? 0 : RECOVER_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [unhappy, droop, still, run.round])

  // A fit grows the plant for a moment, then ends the round, once. The ref keeps a new `run`
  // (its identity changes with every state change) from re-arming the timer as the round ends.
  const fitRef = useRef(run.fit)
  fitRef.current = run.fit
  useEffect(() => {
    if (!fitted) return
    const t = setTimeout(
      () => {
        fitRef.current()
      },
      still ? 0 : GROW_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [fitted, still])

  const grow = (line: string) => {
    setFitted(true)
    setUnhappy(false)
    setDroop(false)
    character.react('happy')
    setCaption(line)
    announce(`${line} ${PLANT_STATES[growthState(run.round, true)]}`)
  }
  const notYet = (id: string, why: string) => {
    setBobbing(id)
    setCaption(`${L.notHappy} ${why}`)
    announce(`${L.notHappy} ${why}`)
    run.notYet()
  }

  const chooseSoil = (id: SoilId) => {
    if (fitted) return
    setSoil(id)
    play('realm.place')
    if (soilSuits(id)) grow(SOILS[id].why)
    else {
      setUnhappy(true)
      setRemoved((r) => [...r, id])
      notYet(id, SOILS[id].why)
    }
  }
  const chooseWater = (id: WaterId) => {
    if (fitted) return
    setWaterKey((k) => k + 1)
    play('realm.conservatory.water')
    if (waterSuits(id)) grow(WATERS[id].why)
    else {
      setDroop(true)
      notYet(id, WATERS[id].why)
    }
  }
  const turn = (by: -1 | 1) => {
    if (fitted) return
    const next = turnMirror(mirror, by)
    setMirror(next)
    play('realm.pick')
    if (beamOnLeaves(set, next)) grow(`${L.beamOnLeaves} ${LIGHT_FACT}`)
    else announce(L.beamMissed)
  }
  const chooseCare = (need: NeedId) => {
    if (fitted) return
    play('realm.place')
    if (careFits(set, need)) grow(NEEDS[need].restored)
    else {
      setDroop(true)
      notYet(need, L.careLook)
    }
  }

  // Hints (design §6.10): step 2 the need that matters pulses; step 3 two choices leave.
  const needNow: NeedId = kind === 'care' ? set.missing : NEED_OF_ROUND[kind]
  const pulse = run.hintStep >= 2
  const soilsShown = set.soils.filter((s) => !removed.includes(s))
  const hiddenSoils = run.hintStep >= 3 ? strayChoices(soilsShown, soilSuits) : []
  const hiddenWaters = run.hintStep >= 3 ? strayChoices(set.waters, waterSuits) : []
  const hiddenCares = run.hintStep >= 3 ? strayChoices<NeedId>(['soil', 'water', 'light'], (n) => careFits(set, n)) : []
  const levels: Record<NeedId, 0 | 0.5 | 1> =
    kind === 'care' ? needLevels(set) : { soil: run.round > 0 ? 1 : 0, water: run.round > 1 ? 1 : 0, light: run.round > 2 ? 1 : 0 }
  const direction = mirrorDirection(set, mirror)
  const lean = kind === 'light' ? leanToward(mirror) : run.round > 2 ? leanToward(set.mirrorTarget) * 0.5 : 0

  return (
    <div data-activity-view="grow-the-moonflower" data-set={set.id} data-round-kind={kind} data-still={String(still)} style={boardStyle} className={BOARD_PANEL}>
      <MoonflowerScene
        state={state}
        soil={soil}
        unhappy={unhappy}
        droop={droop}
        mirror={kind === 'light' ? mirror : null}
        beamOn={kind === 'light' && beamOnLeaves(set, mirror)}
        lean={lean}
        waterKey={waterKey}
        ghostMirror={kind === 'light' && run.hintStep >= 3 ? set.mirrorTarget : null}
        still={still}
      />
      <p data-round-prompt="" className="text-center font-body text-body text-parchment-light">
        {PROMPT[kind]}
      </p>
      <p data-moonflower-caption="" className="min-h-[1.5em] text-center font-body text-body text-parchment-light">
        {caption}
      </p>
      <ul aria-label={L.needs} className="flex flex-wrap justify-center gap-space-3" data-needs="">
        {(['soil', 'water', 'light'] as const).map((n) => (
          <li
            key={n}
            data-need={n}
            data-level={levels[n]}
            data-pulse={String(pulse && n === needNow)}
            className={`flex items-center gap-space-1 rounded-full border-2 px-space-3 py-space-1 font-ui text-body-sm text-parchment-light ${pulse && n === needNow && !still ? 'animate-realm-glint' : ''}`}
            style={{ borderColor: pulse && n === needNow ? I.turquoise : 'transparent' }}
          >
            <NeedGlyph need={n} level={levels[n]} />
            <span>
              {NEEDS[n].name}: {LEVEL_WORD[levels[n]]}
            </span>
          </li>
        ))}
      </ul>
      {kind === 'soil' ? (
        <ul aria-label={L.grounds} className="flex flex-wrap justify-center gap-space-3">
          {soilsShown
            .filter((s) => !hiddenSoils.includes(s))
            .map((s) => (
              <li key={s} className="relative">
                <button type="button" data-choice={s} aria-disabled={fitted} onClick={() => { chooseSoil(s) }} className={CHOICE_CLASS} style={{ ...choiceStyle(false), ...(bobbing === s ? bobOnce(still) : undefined) }}>
                  <SoilSwatch id={s} />
                  {SOILS[s].name}
                </button>
                {demo && soilSuits(s) ? <DemoBadge step={1} /> : null}
              </li>
            ))}
        </ul>
      ) : null}
      {kind === 'water' ? (
        <ul aria-label={L.amounts} className="flex flex-wrap justify-center gap-space-3">
          {set.waters
            .filter((w) => !hiddenWaters.includes(w))
            .map((w) => (
              <li key={w} className="relative">
                <button type="button" data-choice={w} aria-disabled={fitted} onClick={() => { chooseWater(w) }} className={CHOICE_CLASS} style={{ ...choiceStyle(false), ...(bobbing === w ? bobOnce(still) : undefined) }}>
                  <WaterDrops n={DROPS[w]} />
                  {WATERS[w].name}
                </button>
                {demo && waterSuits(w) ? <DemoBadge step={1} /> : null}
              </li>
            ))}
        </ul>
      ) : null}
      {kind === 'light' ? (
        <div
          role="group"
          aria-label={L.promptLight}
          tabIndex={0}
          data-mirror=""
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault()
              turn(-1)
            } else if (e.key === 'ArrowRight') {
              e.preventDefault()
              turn(1)
            }
          }}
          className="flex flex-wrap items-center justify-center gap-space-3 rounded-2xl p-space-1 focus-visible:outline focus-visible:outline-4 focus-visible:outline-moon-purple-light"
        >
          <span className="relative">
            <button type="button" data-turn="left" aria-disabled={fitted} onClick={() => { turn(-1) }} className={CHOICE_CLASS} style={choiceStyle(false, run.hintStep >= 2 && direction === -1)}>
              <span aria-hidden="true">◀</span>
              {L.mirrorLeft}
            </button>
            {demo && direction === -1 ? <DemoBadge step={1} /> : null}
          </span>
          <span className="relative">
            <button type="button" data-turn="right" aria-disabled={fitted} onClick={() => { turn(1) }} className={CHOICE_CLASS} style={choiceStyle(false, run.hintStep >= 2 && direction === 1)}>
              <span aria-hidden="true">▶</span>
              {L.mirrorRight}
            </button>
            {demo && direction === 1 ? <DemoBadge step={1} /> : null}
          </span>
        </div>
      ) : null}
      {kind === 'care' ? (
        <ul aria-label={L.cares} className="flex flex-wrap justify-center gap-space-3">
          {(['soil', 'water', 'light'] as const)
            .filter((n) => !hiddenCares.includes(n))
            .map((n) => (
              <li key={n} className="relative">
                <button type="button" data-choice={`care-${n}`} aria-disabled={fitted} onClick={() => { chooseCare(n) }} className={CHOICE_CLASS} style={{ ...choiceStyle(false), ...(bobbing === n ? bobOnce(still) : undefined) }}>
                  <NeedGlyph need={n} />
                  {NEEDS[n].action}
                </button>
                {demo && careFits(set, n) ? <DemoBadge step={1} /> : null}
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  )
}

function SoilSwatch({ id }: { id: SoilId }) {
  const grain = id === 'pebbles' || id === 'gravel'
  return (
    <svg aria-hidden="true" width="40" height="22" viewBox="0 0 40 22" data-swatch={id}>
      <path d="M2 20 C6 8 14 4 20 4 C26 4 34 8 38 20 Z" fill={id === 'sand' ? I.gold : id === 'rich-soil' ? I.bark : id === 'wet-mud' || id === 'dry-clay' ? I.barkLight : I.stone} />
      {grain ? [8, 16, 24, 31].map((x) => <circle key={`p-${String(x)}`} cx={x} cy={15 - (x % 3)} r="3" fill={I.stoneLight} />) : null}
      {id === 'wet-mud' ? <path d="M6 18 H34" stroke={I.turquoise} strokeWidth="2" /> : null}
      {id === 'dry-clay' ? <path d="M12 12 l4 5 l5 -4 M24 10 l3 6" stroke={I.gold} strokeWidth="1.5" fill="none" /> : null}
    </svg>
  )
}

function WaterDrops({ n }: { n: number }) {
  return (
    <svg aria-hidden="true" width={Math.min(n, 7) * 9 + 4} height="20" viewBox={`0 0 ${String(Math.min(n, 7) * 9 + 4)} 20`} data-drops={n}>
      {Array.from({ length: Math.min(n, 7) }, (_, k) => (
        <path key={`w-${String(k)}`} d={`M${String(6 + k * 9)} 3 C${String(10 + k * 9)} 9 ${String(11 + k * 9)} 12 ${String(11 + k * 9)} 14 A5 5 0 0 1 ${String(1 + k * 9)} 14 C${String(1 + k * 9)} 12 ${String(2 + k * 9)} 9 ${String(6 + k * 9)} 3 Z`} fill={I.turquoise} />
      ))}
    </svg>
  )
}
