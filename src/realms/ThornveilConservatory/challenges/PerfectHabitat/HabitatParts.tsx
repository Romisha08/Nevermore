import type { CSSProperties } from 'react'

import { useDragPiece } from '@ui/PlacementBoard'

import { THORNVEIL_INK as I } from '../../content/palette'
import { ANIMALS, HABITATS } from '../../content/science'
import type { AnimalId, HabitatId } from '../../content/science'
import { CHOICE_CLASS, bobOnce, choiceStyle } from '../board'
import { DemoBadge } from '../BoardParts'
import { behaviourOf, domeSlot } from './rules'

// The Whispering Pond close-up parts (design §6.11): rustling leaves, the creatures, and a row of
// glass habitat domes. Each dome has a name and a shape-coded badge, never colour alone.

/** A small friendly creature, 64 units square. */
export function AnimalArt({ id, size = 48 }: { id: AnimalId; size?: number }) {
  const eye = (x: number, y: number) => <circle cx={x} cy={y} r="2.6" fill={I.night} />
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" data-animal-art={id}>
      {id === 'fish' ? (
        <g>
          <path d="M10 32 C20 18 40 18 48 32 C40 46 20 46 10 32 Z" fill={I.amber} />
          <path d="M48 32 L60 22 V42 Z" fill={I.amberLight} />
          {eye(20, 30)}
        </g>
      ) : null}
      {id === 'bird' || id === 'owl' ? (
        <g>
          <ellipse cx="32" cy="38" rx="16" ry="18" fill={id === 'owl' ? I.barkLight : I.lavender} />
          <circle cx="32" cy="22" r="12" fill={id === 'owl' ? I.barkLight : I.lavender} />
          {id === 'owl' ? (
            <>
              <circle cx="26" cy="22" r="5" fill={I.glow} />
              <circle cx="38" cy="22" r="5" fill={I.glow} />
              {eye(26, 22)}
              {eye(38, 22)}
              <path d="M22 12 l4 6 M42 12 l-4 6" stroke={I.bark} strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              {eye(36, 20)}
              <path d="M44 22 L52 24 L44 27 Z" fill={I.amber} />
            </>
          )}
          <path d="M18 38 C10 34 10 46 18 48" fill={id === 'owl' ? I.bark : I.teal} />
        </g>
      ) : null}
      {id === 'frog' ? (
        <g>
          <ellipse cx="32" cy="40" rx="20" ry="14" fill={I.moss} />
          <circle cx="22" cy="26" r="7" fill={I.mossLight} />
          <circle cx="42" cy="26" r="7" fill={I.mossLight} />
          {eye(22, 26)}
          {eye(42, 26)}
          <path d="M24 44 Q32 50 40 44" fill="none" stroke={I.tealDeep} strokeWidth="2" />
        </g>
      ) : null}
      {id === 'polar-bear' ? (
        <g>
          <ellipse cx="32" cy="40" rx="20" ry="15" fill={I.moon} />
          <circle cx="32" cy="24" r="12" fill={I.moon} />
          <circle cx="22" cy="14" r="4" fill={I.moon} />
          <circle cx="42" cy="14" r="4" fill={I.moon} />
          {eye(27, 22)}
          {eye(37, 22)}
          <circle cx="32" cy="28" r="3" fill={I.night} />
        </g>
      ) : null}
      {id === 'penguin' ? (
        <g>
          <ellipse cx="32" cy="36" rx="15" ry="22" fill={I.night} stroke={I.stoneLight} strokeWidth="1.5" />
          <ellipse cx="32" cy="40" rx="9" ry="15" fill={I.moon} />
          {eye(28, 22)}
          {eye(36, 22)}
          <path d="M30 26 L34 26 L32 30 Z" fill={I.amber} />
        </g>
      ) : null}
      {id === 'bee' ? (
        <g>
          <ellipse cx="32" cy="36" rx="16" ry="11" fill={I.amberLight} />
          <path d="M26 26 V46 M34 26 V46" stroke={I.night} strokeWidth="4" />
          <ellipse cx="28" cy="22" rx="8" ry="6" fill={I.moon} opacity="0.8" />
          <ellipse cx="38" cy="22" rx="8" ry="6" fill={I.moon} opacity="0.8" />
          {eye(44, 34)}
        </g>
      ) : null}
      {id === 'rabbit' ? (
        <g>
          <ellipse cx="32" cy="42" rx="16" ry="14" fill={I.stoneLight} />
          <circle cx="32" cy="28" r="10" fill={I.stoneLight} />
          <ellipse cx="26" cy="12" rx="4" ry="10" fill={I.stoneLight} />
          <ellipse cx="38" cy="12" rx="4" ry="10" fill={I.stoneLight} />
          {eye(28, 27)}
          {eye(36, 27)}
          <circle cx="32" cy="32" r="2" fill={I.rose} />
        </g>
      ) : null}
      {id === 'duck' ? (
        <g>
          <ellipse cx="30" cy="40" rx="18" ry="12" fill={I.moon} />
          <circle cx="42" cy="24" r="9" fill={I.emerald} />
          {eye(44, 22)}
          <path d="M50 24 L60 26 L50 29 Z" fill={I.amber} />
        </g>
      ) : null}
      {id === 'camel' ? (
        <g>
          <path d="M8 40 C12 22 22 22 26 30 C30 20 40 20 44 32 L52 20 L58 22 L50 40 Z" fill={I.gold} />
          <path d="M14 40 V56 M24 40 V56 M38 40 V56 M46 40 V56" stroke={I.gold} strokeWidth="4" />
          {eye(54, 24)}
        </g>
      ) : null}
      {id === 'seal' ? (
        <g>
          <path d="M8 46 C14 30 34 24 48 28 C56 30 58 38 52 40 C44 42 40 50 30 52 C20 54 10 52 8 46 Z" fill={I.stone} />
          {eye(46, 32)}
          <path d="M52 36 l6 -2 M52 38 l6 1" stroke={I.moon} strokeWidth="1" />
        </g>
      ) : null}
      {id === 'squirrel' ? (
        <g>
          <path d="M40 50 C60 44 60 16 44 14 C36 14 38 28 44 32" fill={I.amber} />
          <ellipse cx="28" cy="40" rx="12" ry="13" fill={I.barkLight} />
          <circle cx="24" cy="24" r="8" fill={I.barkLight} />
          {eye(22, 23)}
        </g>
      ) : null}
      {id === 'heron' ? (
        <g>
          <ellipse cx="30" cy="30" rx="12" ry="9" fill={I.stoneLight} />
          <path d="M36 24 C40 14 44 10 48 10" fill="none" stroke={I.stoneLight} strokeWidth="5" strokeLinecap="round" />
          <path d="M48 10 L60 12 L48 14 Z" fill={I.amber} />
          {eye(47, 9)}
          <path d="M26 38 V58 M32 38 V58" stroke={I.amber} strokeWidth="2" />
        </g>
      ) : null}
      {id === 'ant' ? (
        <g>
          <circle cx="18" cy="38" r="7" fill={I.bark} />
          <circle cx="32" cy="38" r="6" fill={I.bark} />
          <circle cx="46" cy="36" r="7" fill={I.bark} />
          {eye(48, 34)}
          <path d="M28 42 L22 52 M32 44 V54 M36 42 L42 52 M48 30 L54 22" stroke={I.bark} strokeWidth="2" />
        </g>
      ) : null}
    </svg>
  )
}

function BadgeShape({ habitat }: { habitat: HabitatId }) {
  const b = HABITATS[habitat].badge
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" data-badge={b}>
      {b === 'wave' ? <path d="M1 12 C5 6 8 16 12 10 C15 5 17 12 19 9" fill="none" stroke={I.amberLight} strokeWidth="2.5" /> : null}
      {b === 'triangle' ? <path d="M10 2 L18 18 H2 Z" fill={I.amberLight} /> : null}
      {b === 'flower' ? [0, 72, 144, 216, 288].map((a) => <circle key={`f-${String(a)}`} cx="10" cy="5" r="3.5" fill={I.amberLight} transform={`rotate(${String(a)} 10 10)`} />) : null}
      {b === 'snowflake' ? <path d="M10 1 V19 M2 5 L18 15 M2 15 L18 5" stroke={I.amberLight} strokeWidth="2.2" /> : null}
      {b === 'arc' ? <path d="M1 17 A9 9 0 0 1 19 17 Z" fill={I.amberLight} /> : null}
      {b === 'square' ? <rect x="3" y="3" width="14" height="14" fill={I.amberLight} /> : null}
    </svg>
  )
}

/** The small world inside a dome. */
function DomeWorld({ habitat }: { habitat: HabitatId }) {
  switch (habitat) {
    case 'water':
      return (
        <g>
          <rect x="14" y="62" width="92" height="28" fill={I.water} />
          <path d="M18 70 C28 64 36 76 46 70 C56 64 64 76 74 70 C84 64 92 76 102 70" fill="none" stroke={I.turquoise} strokeWidth="2.5" />
        </g>
      )
    case 'treetop':
      return (
        <g>
          <path d="M58 90 V50" stroke={I.bark} strokeWidth="8" />
          <ellipse cx="60" cy="42" rx="34" ry="22" fill={I.forest} />
          <ellipse cx="46" cy="50" rx="18" ry="12" fill={I.emerald} />
        </g>
      )
    case 'meadow':
      return (
        <g>
          <rect x="14" y="70" width="92" height="20" fill={I.moss} />
          {[28, 48, 68, 88].map((x) => (
            <g key={`m-${String(x)}`}>
              <path d={`M${String(x)} 72 V58`} stroke={I.forest} strokeWidth="2" />
              <circle cx={x} cy="56" r="5" fill={x % 40 === 8 ? I.lavender : I.rose} />
            </g>
          ))}
        </g>
      )
    case 'ice':
      return (
        <g>
          <path d="M14 90 L30 66 L46 76 L64 60 L82 74 L106 66 V90 Z" fill={I.moon} />
          {[30, 60, 88].map((x) => (
            <circle key={`s-${String(x)}`} cx={x} cy={40 + (x % 3) * 6} r="2.5" fill={I.moon} />
          ))}
        </g>
      )
    case 'dune':
      return (
        <g>
          <path d="M14 90 C30 66 50 64 68 76 C84 66 98 70 106 80 V90 Z" fill={I.gold} />
          <circle cx="88" cy="36" r="9" fill={I.amberLight} opacity="0.8" />
        </g>
      )
    case 'burrow':
      return (
        <g>
          <rect x="14" y="56" width="92" height="34" fill={I.bark} />
          <rect x="14" y="52" width="92" height="6" fill={I.moss} />
          <ellipse cx="60" cy="76" rx="18" ry="11" fill={I.night} />
        </g>
      )
    default:
      return null
  }
}

export interface HabitatDomeProps {
  habitat: HabitatId
  /** Creatures already living here. */
  residents: readonly AnimalId[]
  highlight: boolean
  closed: boolean
  demo: boolean
  still: boolean
  disabled: boolean
  onPlace: () => void
}

/** One glass habitat dome: a drop slot and a button. */
export function HabitatDome({ habitat, residents, highlight, closed, demo, still, disabled, onPlace }: HabitatDomeProps) {
  const name = HABITATS[habitat].name
  const label = closed ? `${name}, closed` : residents.length ? `${name}, home to ${residents.map((r) => ANIMALS[r].name).join(' and ')}` : name
  return (
    <div className="relative">
      <button
        type="button"
        data-drop-slot={domeSlot(habitat)}
        data-dome={habitat}
        data-highlight={String(highlight)}
        data-closed={String(closed)}
        aria-label={label}
        aria-disabled={closed || disabled}
        onClick={() => {
          if (!closed && !disabled) onPlace()
        }}
        className={`${CHOICE_CLASS} w-[8.5rem] ${highlight && !still ? 'animate-realm-glint' : ''}`}
        style={{ ...choiceStyle(false, highlight), opacity: closed ? 0.45 : 1 }}
      >
        <svg aria-hidden="true" viewBox="0 0 120 104" className="h-[5.5rem] w-full">
          <defs>
            <radialGradient id={`tv-dome-${habitat}`} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor={I.moon} stopOpacity="0.35" />
              <stop offset="0.7" stopColor={I.turquoise} stopOpacity="0.1" />
              <stop offset="1" stopColor={I.turquoise} stopOpacity="0.25" />
            </radialGradient>
          </defs>
          <rect x="8" y="88" width="104" height="12" rx="4" fill={I.stoneDark} stroke={I.gold} strokeWidth="1.5" />
          <DomeWorld habitat={habitat} />
          {residents.map((r, i) => (
            <g key={r} transform={`translate(${String(20 + i * 38)} 46)`}>
              <g className={!still ? behaviourClass(r) : undefined} style={BEHAVIOUR_STYLE} data-resident={r} data-behaviour={behaviourOf(r)}>
                {behaviourOf(r) === 'nest' ? <path d="M2 36 C10 42 28 42 36 36" fill="none" stroke={I.barkLight} strokeWidth="4" strokeLinecap="round" /> : null}
                <AnimalArt id={r} size={38} />
              </g>
            </g>
          ))}
          {/* The glass: an ellipse gradient with a bright edge highlight */}
          <path d="M12 90 C12 30 40 8 60 8 C80 8 108 30 108 90 Z" fill={`url(#tv-dome-${habitat})`} stroke={I.moon} strokeOpacity="0.7" strokeWidth="2" />
          <path d="M26 70 C24 44 36 24 52 18" fill="none" stroke={I.moon} strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
          {closed ? <path d="M12 90 C12 30 40 8 60 8 C80 8 108 30 108 90 Z" fill={I.night} opacity="0.55" /> : null}
        </svg>
        <span className="flex items-center gap-space-1">
          <BadgeShape habitat={habitat} />
          {name}
        </span>
      </button>
      {demo ? <DemoBadge step={2} /> : null}
    </div>
  )
}

function behaviourClass(animal: AnimalId): string {
  const b = behaviourOf(animal)
  return b === 'swim' || b === 'slide' ? 'animate-realm-sway' : b === 'hop' ? 'animate-realm-bob' : 'animate-realm-bob-slow'
}
const BEHAVIOUR_STYLE = { transformBox: 'fill-box', transformOrigin: '50% 100%', '--sway': '6deg', '--bob': '-4px' } as CSSProperties

export interface StoneAnimalProps {
  animal: AnimalId
  bobbing: boolean
  demo: boolean
  still: boolean
  disabled: boolean
  onDrop: (habitat: HabitatId) => void
}

/** The creature on the stepping stone, with its name label. It can be dragged to a dome. */
export function StoneAnimal({ animal, bobbing, demo, still, disabled, onDrop }: StoneAnimalProps) {
  const { handlers, consumeClick } = useDragPiece({
    still,
    // The creature on the stone is already the one in hand, so starting a drag changes nothing.
    onStart: () => undefined,
    onDrop: (slot) => {
      if (slot?.startsWith('dome-')) onDrop(slot.slice(5) as HabitatId)
    },
  })
  return (
    <div className="relative">
      <button
        type="button"
        data-piece={`animal-${animal}`}
        data-stone-animal={animal}
        aria-label={`${ANIMALS[animal].name}, on the stepping stone. Choose a habitat.`}
        aria-disabled={disabled}
        onClick={() => {
          consumeClick()
        }}
        {...handlers}
        className={CHOICE_CLASS}
        style={{ ...choiceStyle(true), ...(bobbing ? bobOnce(still) : undefined) }}
      >
        <AnimalArt id={animal} size={52} />
        <span>{ANIMALS[animal].name}</span>
      </button>
      {demo ? <DemoBadge step={1} /> : null}
    </div>
  )
}

/** A rustling leaf hiding a creature. */
export function RustlingLeaf({ index, still, demo, disabled, onReveal }: { index: number; still: boolean; demo: boolean; disabled: boolean; onReveal: () => void }) {
  return (
    <div className="relative">
      <button
        type="button"
        data-leaf={index}
        aria-label={`Rustling leaf ${String(index + 1)}`}
        aria-disabled={disabled}
        onClick={() => {
          if (!disabled) onReveal()
        }}
        className={CHOICE_CLASS}
        style={choiceStyle(false)}
      >
        <svg aria-hidden="true" width="56" height="44" viewBox="0 0 56 44" className={still ? '' : 'animate-realm-plant-sway'} style={{ transformOrigin: '50% 100%', animationDelay: `${String(-index * 1.3)}s` }}>
          <path d="M4 40 C8 14 30 2 52 4 C50 26 34 42 4 40 Z" fill={I.emerald} stroke={I.tealDeep} strokeWidth="1.5" />
          <path d="M6 38 C20 28 34 16 48 8" stroke={I.mossLight} strokeWidth="1.5" fill="none" />
          <path d="M14 30 C6 20 10 10 20 6" fill="none" stroke={I.forest} strokeWidth="5" strokeLinecap="round" />
        </svg>
      </button>
      {demo ? <DemoBadge step={1} /> : null}
    </div>
  )
}
