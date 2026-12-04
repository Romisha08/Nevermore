import { useEffect, useMemo, useRef, useState } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { HABITAT_LINES as L, outComes } from '../../content/lines'
import { THORNVEIL_INK as I } from '../../content/palette'
import { ANIMALS, HABITATS } from '../../content/science'
import type { AnimalId, HabitatId } from '../../content/science'
import { BOARD_PANEL, DEMO_MS, SCENE_CLASS, boardStyle } from '../board'
import { HABITAT_SETS } from './content'
import { HabitatDome, RustlingLeaf, StoneAnimal } from './HabitatParts'
import { allHome, domeToClose, nextHidden, suitableDomes, suits } from './rules'

/** The settled creatures show their behaviour for a moment before the round ends. */
export const SETTLE_MS = 1000

/**
 * The Perfect Habitat (design §6.11), at the Whispering Pond. Rustling leaves hide the creatures.
 * Tapping a leaf brings the next one out onto the stepping stone with its name; the child then
 * chooses a dome (tap, Enter or drag). A dome that suits glows and the creature settles in; one
 * that does not gives a kind one-line reason as a caption, and the creature steps back.
 */
export default function PerfectHabitat({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const set = useMemo(() => pickContent(HABITAT_SETS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [revealed, setRevealed] = useState<AnimalId[]>([])
  const [placed, setPlaced] = useState<Partial<Record<AnimalId, HabitatId>>>({})
  const [caption, setCaption] = useState<string>(L.tapLeaf)
  const [bobbing, setBobbing] = useState(false)
  const [glowing, setGlowing] = useState<HabitatId | null>(null)
  const [demo, setDemo] = useState(false)
  const done = allHome(set, placed)

  useEffect(() => {
    seen.current.add(set.id)
    setRevealed([])
    setPlaced({})
    setCaption(L.tapLeaf)
    setGlowing(null)
    announce(`${String(set.animals.length)} rustling leaves by the pond. ${L.tapLeaf}`)
  }, [set, announce])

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

  // Once everyone is home the round ends, once (the ref keeps a new `run` from re-arming it).
  const fitRef = useRef(run.fit)
  fitRef.current = run.fit
  useEffect(() => {
    if (!done) return
    const t = setTimeout(
      () => {
        fitRef.current()
      },
      still ? 0 : SETTLE_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [done, still])

  useEffect(() => {
    if (!bobbing) return
    const t = setTimeout(() => {
      setBobbing(false)
    }, 600)
    return () => {
      clearTimeout(t)
    }
  }, [bobbing])

  // The creature on the stone: revealed but not yet home.
  const onStone = revealed.find((a) => placed[a] === undefined) ?? null
  const waiting = set.animals.filter((a) => placed[a] === undefined)
  const hidden = nextHidden(set, revealed)

  const reveal = () => {
    if (onStone || !hidden) return
    setRevealed((r) => [...r, hidden])
    play('realm.pick')
    character.look({ x: 680, y: 420 })
    const line = outComes(ANIMALS[hidden].name)
    setCaption(line)
    announce(line)
  }

  const place = (habitat: HabitatId) => {
    if (!onStone || done) return
    if (suits(onStone, habitat)) {
      const next = { ...placed, [onStone]: habitat }
      setPlaced(next)
      setGlowing(habitat)
      play('realm.conservatory.water')
      const line = `${ANIMALS[onStone].needs}${allHome(set, next) ? ` ${L.allHome}` : ''}`
      setCaption(line)
      announce(line)
    } else {
      setBobbing(true)
      const line = `${L.notQuite} ${ANIMALS[onStone].needs}`
      setCaption(line)
      announce(line)
      run.notYet()
    }
  }

  // Hints (design §6.11): step 2 the suitable domes pulse; step 3 one unsuitable dome closes.
  const pulse = run.hintStep >= 2 && onStone ? suitableDomes(set, onStone) : []
  const closed = run.hintStep >= 3 && onStone ? domeToClose(set, onStone, waiting) : null
  const demoDome = onStone ? suitableDomes(set, onStone)[0] : null

  return (
    <div data-activity-view="perfect-habitat" data-set={set.id} data-still={String(still)} style={boardStyle} className={BOARD_PANEL}>
      <div className="relative w-full">
        <PondBackdrop />
        <div className="absolute inset-0 flex items-center justify-center gap-space-4 px-space-4">
          <ul aria-label={L.leaves} className="flex flex-wrap items-center justify-center gap-space-2">
            {set.animals.map((a, i) =>
              revealed.includes(a) ? null : (
                <li key={`leaf-${a}`}>
                  <RustlingLeaf index={i} still={still} demo={demo && !onStone && a === hidden} disabled={onStone !== null || done} onReveal={reveal} />
                </li>
              ),
            )}
          </ul>
          <div aria-label={L.stone} role="group" data-stone="" className="flex min-h-[7rem] min-w-[7rem] items-center justify-center rounded-full" style={{ background: I.stone, boxShadow: `0 6px 0 ${I.stoneDark}` }}>
            {onStone ? <StoneAnimal animal={onStone} bobbing={bobbing} demo={demo} still={still} disabled={done} onDrop={place} /> : null}
          </div>
        </div>
      </div>
      <p data-habitat-caption="" className="min-h-[1.5em] text-center font-body text-body text-parchment-light">
        {caption}
      </p>
      <ul aria-label={L.domes} className="flex flex-wrap justify-center gap-space-3">
        {set.domes.map((d) => (
          <li key={d}>
            <HabitatDome
              habitat={d}
              residents={set.animals.filter((a) => placed[a] === d)}
              highlight={pulse.includes(d) || glowing === d}
              closed={closed === d}
              demo={demo && d === demoDome}
              still={still}
              disabled={!onStone || done}
              onPlace={() => {
                place(d)
              }}
            />
          </li>
        ))}
      </ul>
      <p className="sr-only">{set.domes.map((d) => HABITATS[d].name).join(', ')}</p>
    </div>
  )
}

/** The Whispering Pond behind the leaves and the stone: moonlit water, lily pads, reeds. */
function PondBackdrop() {
  return (
    <svg viewBox="0 0 800 200" aria-hidden="true" className={SCENE_CLASS} data-pond-backdrop="">
      <rect width="800" height="200" fill={I.skyDeep} />
      <circle cx="680" cy="40" r="22" fill={I.moon} />
      <ellipse cx="400" cy="140" rx="400" ry="70" fill={I.water} />
      <ellipse cx="560" cy="120" rx="90" ry="6" fill={I.moon} opacity="0.25" />
      {[
        [90, 150, 40],
        [210, 172, 30],
        [620, 168, 36],
        [720, 140, 26],
      ].map(([x, y, r]) => (
        <ellipse key={`pad-${String(x)}`} cx={x} cy={y} rx={r} ry={r * 0.35} fill={I.emerald} stroke={I.tealDeep} strokeWidth="2" />
      ))}
      {[40, 760].map((x) => (
        <g key={`reed-${String(x)}`}>
          {[0, 10, 20].map((dx) => (
            <path key={`r-${String(dx)}`} d={`M${String(x + dx - 10)} 200 Q${String(x + dx - 6)} 140 ${String(x + dx - 12 + (dx % 20))} 90`} fill="none" stroke={I.moss} strokeWidth="4" />
          ))}
        </g>
      ))}
      <circle cx="150" cy="150" r="7" fill={I.lavender} />
      <circle cx="650" cy="162" r="7" fill={I.turquoise} />
    </svg>
  )
}
