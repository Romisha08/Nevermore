import { useRef } from 'react'
import type { CSSProperties } from 'react'

import { useProgressStore } from '@core/progress/progressStore'
import { useLookAt } from '@core/realm/hooks/useLookAt'
import type { CharacterPose, CharacterProps } from '@core/realm/types'

import { KEEPER_AT } from '../content/layout'
import { THORNVEIL_INK as I } from '../content/palette'
import { keeperPose } from './keeperPose'
import { useKeeperSession } from './keeperSession'

const LEAF_DOTS = [
  [84, 118],
  [112, 130],
  [92, 150],
  [116, 162],
  [88, 178],
] as const

/**
 * Madame Wisteria Thorne and Fennel, the keepers of the Thornveil Conservatory (design §7.4,
 * provisional names): a tall, elegant keeper in a silvery-lavender coat embroidered with leaves, a
 * wide-brimmed hat with a small moonflower bud, kind eyes and a lantern-shaped watering can; and
 * Fennel, a small seedling in a teacup who walks on root-feet and has two leaf-ears. Her hat bud
 * brightens once the moonflower has grown. Decorative: the shell's button carries her name.
 */
export function WisteriaThorne({ pose, look, still, detail }: CharacterProps) {
  const ref = useRef<SVGSVGElement>(null)
  useLookAt(ref, KEEPER_AT, look)
  const grown = useProgressStore((s) => s.realms['thornveil-conservatory'].challengesCompleted.includes('grow-the-moonflower'))
  const { lookUp } = useKeeperSession()
  const p = keeperPose(pose)
  const moving = !still
  const smile = lookUp || p.pouring
  const tilt = lookUp ? -10 : p.headTilt
  return (
    <svg ref={ref} aria-hidden="true" data-character="wisteria-thorne" data-pose={pose} data-look-up={String(lookUp)} viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      <ellipse cx="104" cy="196" rx="56" ry="5" fill={I.night} opacity="0.45" />
      <g className={moving && pose === 'idle' && detail === 'full' ? 'animate-realm-bob-slow' : ''} style={{ '--bob': '-2px' } as CSSProperties}>
        {/* The long silvery-lavender coat, embroidered with leaves */}
        <path data-part="coat" d="M78 100 C70 130 62 168 58 194 H150 C146 168 138 130 130 100 C122 92 86 92 78 100 Z" fill={I.lavender} stroke={I.moon} strokeOpacity="0.7" strokeWidth="2" />
        <path d="M104 100 V194" stroke={I.moon} strokeOpacity="0.5" strokeWidth="1.5" />
        {LEAF_DOTS.map(([x, y]) => (
          <path key={`em-${String(x)}-${String(y)}`} d={`M${String(x)} ${String(y)} c4 -6 10 -6 12 0 c-4 4 -10 4 -12 0 Z`} fill={I.emerald} opacity="0.8" />
        ))}
        <path d="M78 100 C92 108 116 108 130 100 L126 112 C112 118 96 118 82 112 Z" fill={I.moon} opacity="0.75" />
        {/* Left arm at her side */}
        <path d="M80 106 C68 126 66 146 70 160" fill="none" stroke={I.lavender} strokeWidth="11" strokeLinecap="round" />
        <circle cx="70" cy="162" r="5" fill={I.glow} opacity="0.85" />
        {/* Right arm with the lantern-shaped watering can: lifted to point, or tipped to pour */}
        <g data-part="can" data-can={p.canLifted ? 'lifted' : p.pouring ? 'pouring' : 'rest'}>
          <path d={p.canLifted ? 'M128 106 C146 96 160 82 168 68' : 'M128 106 C140 124 146 140 148 152'} fill="none" stroke={I.lavender} strokeWidth="11" strokeLinecap="round" />
          <g transform={p.canLifted ? 'translate(160 46) rotate(-30)' : p.pouring ? 'translate(140 148) rotate(28)' : 'translate(138 150)'}>
            <path d="M0 26 H26 V8 C26 0 0 0 0 8 Z" fill={I.gold} stroke={I.iron} strokeWidth="2" />
            <path d="M2 6 C4 -6 22 -6 24 6" fill="none" stroke={I.iron} strokeWidth="2" />
            <path d="M26 12 L42 2" stroke={I.gold} strokeWidth="4" strokeLinecap="round" />
            <circle cx="13" cy="15" r="5" fill={I.amberLight} />
          </g>
          {p.pouring ? (
            <g data-part="pour">
              {[0, 1, 2].map((k) => (
                <ellipse key={`pd-${String(k)}`} cx={182 + k * 4} cy={178 + k * 6} rx="2" ry="3.5" fill={I.turquoise} />
              ))}
            </g>
          ) : null}
        </g>
        {/* Head, kind eyes that follow the child's focus, and the wide-brimmed hat with its bud */}
        <g data-part="head" style={{ transformBox: 'view-box', transformOrigin: '104px 96px', transform: `rotate(${String(tilt)}deg)`, transition: still ? 'none' : 'transform 0.4s ease-in-out' }}>
          <path d="M98 88 V100 H110 V88 Z" fill={I.rose} />
          <ellipse cx="104" cy="70" rx="17" ry="20" fill={I.rose} />
          <path d="M87 66 C86 50 122 50 121 66 C118 58 90 58 87 66 Z" fill={I.barkLight} />
          <g style={{ transform: 'translate(calc(var(--look-x, 0) * 2px), calc(var(--look-y, 0) * 2px))' }}>
            <ellipse cx="97" cy="70" rx="2.6" ry="3" fill={I.night} />
            <ellipse cx="111" cy="70" rx="2.6" ry="3" fill={I.night} />
            <circle cx="98" cy="69" r="0.9" fill={I.moon} />
            <circle cx="112" cy="69" r="0.9" fill={I.moon} />
          </g>
          <path data-part="smile" d={smile ? 'M96 80 Q104 88 112 80' : 'M98 81 Q104 85 110 81'} fill="none" stroke={I.bark} strokeWidth="2" strokeLinecap="round" />
          <circle cx="93" cy="78" r="3" fill={I.rose} opacity="0.6" />
          <circle cx="115" cy="78" r="3" fill={I.rose} opacity="0.6" />
          <ellipse cx="104" cy="54" rx="40" ry="8" fill={I.iron} stroke={I.ironEdge} strokeWidth="2" />
          <path d="M84 54 C84 30 124 30 124 54 Z" fill={I.iron} stroke={I.ironEdge} strokeWidth="2" />
          <path d="M84 50 C96 46 112 46 124 50" fill="none" stroke={I.lavender} strokeWidth="4" />
          {/* The hat's moonflower bud: brighter once the moonflower has grown */}
          <g data-part="hat-bud" data-bright={String(grown)}>
            <circle cx="120" cy="40" r={grown ? 11 : 7} fill={I.glow} opacity={grown ? 0.45 : 0.2} />
            <path d="M120 46 C114 42 114 34 120 30 C126 34 126 42 120 46 Z" fill={grown ? I.moon : I.lavender} stroke={I.gold} strokeWidth="1.2" />
          </g>
        </g>
      </g>
      <Fennel pose={pose} still={still} lookUp={lookUp} />
    </svg>
  )
}

/** Fennel: a seedling in a teacup on root-feet, with two leaf-ears that perk up or droop. */
function Fennel({ pose, still, lookUp }: { pose: CharacterPose; still: boolean; lookUp: boolean }) {
  const p = keeperPose(pose)
  const perk = p.fennelLeaves === 'perk' || lookUp
  const hop = p.fennelHop && !still
  return (
    <g data-part="fennel" data-leaves={perk ? 'perk' : 'droop'} data-hop={String(p.fennelHop)}>
      <g key={hop ? 'hop' : 'stand'} style={hop ? ({ animation: 'realm-bob 360ms ease-in-out 2 alternate', '--bob': '-8px', transformBox: 'fill-box', transformOrigin: '50% 100%' } as CSSProperties) : undefined}>
        <g style={{ transformBox: 'view-box', transformOrigin: '40px 190px', transform: `rotate(${String(pose === 'think' ? -10 : 0)}deg)`, transition: still ? 'none' : 'transform 0.3s ease-in-out' }}>
          {/* Root-feet */}
          <path d="M30 186 C28 192 24 194 20 194 M50 186 C52 192 56 194 60 194" fill="none" stroke={I.barkLight} strokeWidth="3" strokeLinecap="round" />
          {/* The teacup */}
          <path d="M22 160 H58 C58 178 50 188 40 188 C30 188 22 178 22 160 Z" fill={I.moon} stroke={I.gold} strokeWidth="1.8" />
          <path d="M58 166 C66 166 66 178 56 178" fill="none" stroke={I.gold} strokeWidth="2.5" />
          <path d="M26 170 H54" stroke={I.lavender} strokeWidth="2" />
          {/* The seedling's face and leaf-ears */}
          <ellipse cx="40" cy="158" rx="13" ry="9" fill={I.mossLight} />
          <circle cx="36" cy="157" r="1.8" fill={I.night} />
          <circle cx="44" cy="157" r="1.8" fill={I.night} />
          <path d={p.fennelHop || lookUp ? 'M36 161 Q40 165 44 161' : 'M37 162 Q40 163 43 162'} fill="none" stroke={I.tealDeep} strokeWidth="1.4" />
          <path data-part="fennel-leaf" d={perk ? 'M34 150 C24 136 14 138 12 144 C18 150 28 152 34 150 Z' : 'M32 152 C22 152 14 158 14 164 C22 162 30 158 32 152 Z'} fill={I.emerald} stroke={I.tealDeep} strokeWidth="1" />
          <path data-part="fennel-leaf" d={perk ? 'M46 150 C56 136 66 138 68 144 C62 150 52 152 46 150 Z' : 'M48 152 C58 152 66 158 66 164 C58 162 50 158 48 152 Z'} fill={I.emerald} stroke={I.tealDeep} strokeWidth="1" />
        </g>
      </g>
    </g>
  )
}
