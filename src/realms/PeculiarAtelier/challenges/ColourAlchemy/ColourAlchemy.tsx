import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

import { pickContent } from '@core/realm/contentPicker'
import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { ActivityViewProps } from '@core/realm/types'

import { atelierSession } from '../../characters/atelierSession'
import { BOTTLES, COLOURS } from '../../content/colours'
import type { BottleId, ColourId } from '../../content/colours'
import { ALCHEMY_LINES as L } from '../../content/lines'
import { HUB_INK as I } from '../../content/palette'
import { PatternDef, Swatch } from '../../components/art/Pattern'
import { BOARD_PANEL, CHOICE_CLASS, DEMO_MS, ROW_CLASS, SCENE_CLASS, boardStyle, choiceStyle } from '../board'
import { DemoBadge, WhistleBadge } from '../BoardParts'
import { ALCHEMY_REQUESTS, PAINT_PARTS } from './content'
import type { PaintPart } from './content'
import { RECIPES, mix, plateFor, pour } from './rules'

/** The mix swirls for about 2 s (design §6.15), slowly and with no flash. */
export const SWIRL_MS = 2000
/** The painted machine hums before the round ends. */
export const HUM_MS = 900

const PART_NAME: Record<PaintPart, string> = Object.fromEntries(PAINT_PARTS.map((p) => [p.id, p.name])) as Record<PaintPart, string>
const BOTTLE_LABEL: Record<BottleId, string> = Object.fromEntries(BOTTLES.map((b) => [b.id, b.label])) as Record<BottleId, string>

function requestLine(colour: ColourId | null, part: PaintPart | null): string {
  if (!colour || !part) return L.openRound
  return `Mix ${COLOURS[colour].name.toLowerCase()} and paint the ${PART_NAME[part].toLowerCase()}.`
}

/**
 * The Colour Alchemy (design §6.15), at the shelf of colour bottles. Pour a bottle, then a second:
 * they swirl together in the mixing glass and the name plate shows the result. More bottles can
 * be poured in for tints and shades. Then choose a grey part of the machine and the colour flows
 * onto it. Any colour is lovely; a different colour from the request is a gentle "not yet".
 */
export default function ColourAlchemy({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio()
  const seen = useRef(new Set<string>())
  const item = useMemo(() => pickContent(ALCHEMY_REQUESTS, run.tier, run.seed, seen.current), [run.tier, run.seed])
  const [poured, setPoured] = useState<BottleId[]>([])
  const [glass, setGlass] = useState<ColourId | null>(null)
  const [swirling, setSwirling] = useState(false)
  const [painted, setPainted] = useState<Partial<Record<PaintPart, ColourId>>>({})
  const [humming, setHumming] = useState(false)
  const [caption, setCaption] = useState('')
  const [demo, setDemo] = useState(false)
  const guided = useRef(false)
  const recipe = useMemo<readonly BottleId[]>(() => (item.colour ? (RECIPES[item.colour] ?? []) : []), [item])

  useEffect(() => {
    seen.current.add(item.id)
    setPoured([])
    setGlass(null)
    setSwirling(false)
    setPainted({})
    setHumming(false)
    setCaption('')
    guided.current = false
    announce(`${requestLine(item.colour, item.part)} ${L.pickBottle}`)
  }, [item, announce])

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

  // The swirl: the result shows once it has settled.
  const pending = useRef<ColourId | null>(null)
  useEffect(() => {
    if (!swirling) return
    const t = setTimeout(
      () => {
        setSwirling(false)
        const result = pending.current
        if (!result) return
        setGlass(result)
        play('realm.note-3')
        announce(`${plateFor(result, poured.map((b) => BOTTLE_LABEL[b]))}. ${L.paintNow}`)
      },
      still ? 300 : SWIRL_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [swirling, still, play, announce, poured])

  // Hint step 3: Whistle points; step 4: Whistle pours the requested colour.
  useEffect(() => {
    if (run.hintStep === 3) character.react('point')
    if (run.hintStep === 4 && item.colour) {
      guided.current = true
      setPoured([...recipe])
      setGlass(item.colour)
      setSwirling(false)
      setCaption(L.whistlePours)
      announce(L.whistlePours)
    }
  }, [run.hintStep, item, recipe, character, announce])

  // The painted machine hums, then the round ends, once.
  const fitRef = useRef(run.fit)
  fitRef.current = guided.current ? run.finishTogether : run.fit
  useEffect(() => {
    if (!humming) return
    const t = setTimeout(
      () => {
        fitRef.current()
      },
      still ? 0 : HUM_MS,
    )
    return () => {
      clearTimeout(t)
    }
  }, [humming, still])

  const pourBottle = (bottle: BottleId) => {
    if (swirling || humming) return
    const next = [...poured, bottle]
    setPoured(next)
    play('realm.pick')
    if (next.length === 1) {
      setGlass(bottle)
      setCaption('')
      announce(`${BOTTLE_LABEL[bottle]}. ${L.pickSecond}`)
      return
    }
    pending.current = glass ? mix(glass, bottle) : pour(next)
    setSwirling(true)
    setCaption(L.swirling)
    announce(L.swirling)
  }

  const emptyGlass = () => {
    if (swirling || humming) return
    setPoured([])
    setGlass(null)
    setCaption(L.emptyGlass)
    announce(L.emptyGlass)
  }

  const paint = (part: PaintPart) => {
    if (swirling || humming) return
    if (!glass) {
      setCaption(L.pickBottle)
      announce(L.pickBottle)
      return
    }
    setPainted((p) => ({ ...p, [part]: glass }))
    atelierSession.setLastColour(glass)
    play('realm.place')
    const name = COLOURS[glass].name
    const fits = item.colour === null || (glass === item.colour && part === item.part)
    if (fits) {
      setHumming(true)
      setCaption(L.hums)
      announce(`${name}: ${PART_NAME[part]}. ${L.hums}`)
      character.react('happy')
      play('feedback.correct-answer')
      return
    }
    // Design §6.15's line, split so each part stays short: praise first, then the gentle wish.
    const wish = item.colour && item.part ? `Barnaby would love ${COLOURS[item.colour].name.toLowerCase()} for the ${PART_NAME[item.part].toLowerCase()}.` : ''
    const line = `What a lovely ${name.toLowerCase()}!`
    setCaption(`${line} ${wish}`)
    character.say(line)
    announce(`${line} ${wish}`)
    play('feedback.incorrect-answer')
    run.notYet()
  }

  const glow = (b: BottleId) => run.hintStep >= 2 && recipe.includes(b)
  const dim = (b: BottleId) => run.hintStep >= 3 && recipe.length > 0 && !recipe.includes(b)
  const plate = glass ? plateFor(glass, poured.map((b) => BOTTLE_LABEL[b])) : L.emptyGlass

  return (
    <div data-activity-view="colour-alchemy" data-request={item.id} data-glass={glass ?? ''} data-swirling={String(swirling)} data-still={String(still)} style={boardStyle} className={BOARD_PANEL}>
      <p data-round-prompt="" className="text-center font-body text-body text-parchment-light">
        {requestLine(item.colour, item.part)}
      </p>
      <svg aria-hidden="true" viewBox="0 0 480 240" className={SCENE_CLASS} data-alchemy-scene="">
        <defs>
          {glass ? <PatternDef id="pa-glass-fill" colour={glass} size={14} /> : null}
          {PAINT_PARTS.map((p) => {
            const c = painted[p.id]
            return c ? <PatternDef key={p.id} id={`pa-paint-${p.id}`} colour={c} size={18} /> : null
          })}
        </defs>
        {/* The mural wall behind the machine */}
        <rect x="250" y="20" width="210" height="150" rx="8" fill={painted.wall ? 'url(#pa-paint-wall)' : I.grey} stroke={I.greyDark} strokeWidth="3" />
        {/* The grey machine: balloon, wing and wheel, which hums once painted */}
        <g data-machine={humming ? 'humming' : 'still'} className={humming && !still ? 'animate-realm-bob' : undefined} style={{ '--bob': '-4px' } as CSSProperties}>
          <ellipse cx="355" cy="70" rx="58" ry="36" fill={painted.balloon ? 'url(#pa-paint-balloon)' : I.grey} stroke={I.plum} strokeWidth="3" />
          <path d="M330 104 V130 M380 104 V130" stroke={I.woodDark} strokeWidth="3" />
          <rect x="315" y="130" width="80" height="44" rx="10" fill={I.copperDark} stroke={I.woodDark} strokeWidth="3" />
          <path d="M315 146 C290 136 272 146 266 162 C284 162 300 160 315 158 Z" fill={painted.wing ? 'url(#pa-paint-wing)' : I.grey} stroke={I.plum} strokeWidth="2.5" />
          <circle cx="355" cy="190" r="22" fill={painted.wheel ? 'url(#pa-paint-wheel)' : I.grey} stroke={I.plum} strokeWidth="3" />
          <path d="M339 190 H371 M355 174 V206" stroke={I.plum} strokeWidth="2" />
        </g>
        {/* The mixing glass, with the swirl and the colour */}
        <path d="M70 60 H170 L150 200 C148 210 92 210 90 200 Z" fill={I.glass} fillOpacity="0.25" stroke={I.cream} strokeWidth="3" />
        {glass ? <path d="M78 110 H162 L150 200 C148 210 92 210 90 200 Z" fill="url(#pa-glass-fill)" opacity={swirling ? 0.6 : 1} /> : null}
        {swirling ? <path d="M90 150 C100 120 140 120 146 150 C150 176 106 180 104 160 C102 146 128 144 126 158" fill="none" stroke={I.cream} strokeWidth="4" strokeLinecap="round" className={still ? undefined : 'animate-realm-gear-run'} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} /> : null}
      </svg>
      <p data-name-plate="" className="rounded-xl border-2 px-space-3 py-space-1 text-center font-ui text-body font-bold text-parchment-light" style={{ borderColor: I.copper, background: I.night }}>
        {glass ? <Swatch colour={glass} uid="plate" size={24} /> : null} {swirling ? L.swirling : plate}
      </p>
      <p data-alchemy-caption="" aria-hidden="true" className="min-h-[1.5em] text-center font-body text-body text-parchment-light">
        {caption}
      </p>
      <div className={ROW_CLASS} aria-label={L.flasks} role="group">
        {[0, 1].map((k) => (
          <span key={`flask-${String(k)}`} data-flask={k} className="flex min-h-touch-min min-w-[96px] items-center justify-center gap-space-1 rounded-2xl border-2 px-space-2 font-ui text-body-sm text-parchment-light" style={{ borderColor: I.dusk }}>
            {poured[k] ? <Swatch colour={poured[k]} uid={`flask-${String(k)}`} size={22} /> : null}
            {poured[k] ? BOTTLE_LABEL[poured[k]] : '…'}
          </span>
        ))}
      </div>
      <ul aria-label={L.bottles} className={ROW_CLASS}>
        {BOTTLES.map((b, k) => (
          <li key={b.id} className="relative">
            <button type="button" data-bottle={b.id} aria-disabled={swirling || humming} onClick={() => { pourBottle(b.id) }} className={CHOICE_CLASS} style={choiceStyle(false, glow(b.id), dim(b.id))}>
              <Swatch colour={b.id} uid={`bottle-${b.id}`} />
              {b.label}
            </button>
            {run.hintStep === 3 && recipe[0] === b.id ? <WhistleBadge /> : null}
            {demo && k === 0 ? <DemoBadge step={1} /> : null}
          </li>
        ))}
        <li>
          <button type="button" data-empty-glass="" onClick={emptyGlass} className={CHOICE_CLASS} style={choiceStyle(false)}>
            {L.empty}
          </button>
        </li>
      </ul>
      <ul aria-label={L.parts} className={ROW_CLASS}>
        {PAINT_PARTS.map((p) => (
          <li key={p.id} className="relative">
            <button type="button" data-paint={p.id} aria-disabled={swirling || humming} onClick={() => { paint(p.id) }} className={CHOICE_CLASS} style={choiceStyle(false, glass !== null && (item.part === p.id || item.part === null) && run.hintStep >= 2)}>
              {painted[p.id] ? <Swatch colour={painted[p.id] ?? 'grey'} uid={`part-${p.id}`} size={22} /> : null}
              {p.name}
            </button>
            {demo && p.id === (item.part ?? 'balloon') ? <DemoBadge step={2} /> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
