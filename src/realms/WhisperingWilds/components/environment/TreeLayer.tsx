import type { CSSProperties } from 'react'

import { seededRandom } from '@core/realm/performance'

import { WILDS_INK } from '../../content/palette'
import { Branch, Foliage, Glow, TwistedTrunk } from '../art/forestKit'

export interface TreeLayerProps {
  /** Branches sway (any detail level, never under Still scene). */
  sway: boolean
  /** Level 2+: the tree is awake. */
  awake: boolean
  /** Ancient Tree's Riddles done: carved symbols glow up the trunk. */
  carvings: boolean
  /** Firefly Sequence done: fireflies rest in the canopy as still glints. */
  glints: boolean
  /** Level 3: a few golden leaves fall slowly. */
  falling: boolean
  fade: string
}

const CANOPY = { dark: WILDS_INK.forest, mid: WILDS_INK.deepTeal, light: WILDS_INK.teal }
const BARK = { dark: WILDS_INK.bark, mid: WILDS_INK.forest, light: WILDS_INK.teal }

const BRANCHES = [
  { id: 'left', d: 'M770 250 C700 210 640 200 560 140 C530 118 500 112 470 118', twig: 'M640 196 C620 160 610 130 580 104', pivot: '780px 250px', unfold: -12, crown: [[500, 130], [580, 104], [640, 170]] },
  { id: 'centre', d: 'M800 220 C796 160 812 110 800 50', twig: 'M804 140 C840 112 866 92 892 70', pivot: '800px 220px', unfold: 0, crown: [[800, 60], [880, 80], [740, 96]] },
  { id: 'right', d: 'M830 250 C900 210 960 200 1040 140 C1070 118 1100 112 1130 118', twig: 'M960 196 C980 160 990 130 1020 104', pivot: '820px 250px', unfold: 12, crown: [[1100, 130], [1020, 104], [960, 170]] },
] as const

const random = seededRandom(51)
const GOLD_LEAVES = Array.from({ length: 24 }, () => ({ x: 520 + random() * 560, y: 50 + random() * 180, turn: random() * 180 }))
const GLINTS = Array.from({ length: 12 }, () => ({ x: 420 + random() * 760, y: 70 + random() * 230 }))
const CARVINGS = [600, 555, 510, 465, 420]

/** The Whispering Tree (L1): a gnarled trunk, its carved face, three branch parts and its crown. Decorative. */
export function TreeLayer({ sway, awake, carvings, glints, falling, fade }: TreeLayerProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-tree="">
      {awake ? (
        <g data-backlight="">
          <Glow x={800} y={250} r={340} colour={WILDS_INK.gold} strength={0.6} />
        </g>
      ) : (
        <Glow x={800} y={300} r={260} colour={WILDS_INK.moon} strength={0.25} />
      )}
      <TwistedTrunk x={800} base={650} top={190} width={180} lean={-6} tone={BARK} rim={WILDS_INK.moon} />
      {/* The root arch at its foot, where the path ends */}
      <path d="M700 650 C716 600 760 590 790 600 M900 650 C884 600 840 590 810 600" fill="none" stroke={WILDS_INK.bark} strokeWidth="18" strokeLinecap="round" />
      {/* The carved face the riddles come from */}
      <g data-tree-face="">
        <ellipse cx="800" cy="345" rx="56" ry="64" fill={WILDS_INK.forest} stroke={WILDS_INK.teal} strokeWidth="3" />
        <path d="M772 330 q10 -10 20 0 M808 330 q10 -10 20 0" fill="none" stroke={awake ? WILDS_INK.gold : WILDS_INK.mossLight} strokeWidth="4" strokeLinecap="round" />
        <path d="M782 372 q18 12 36 0" fill="none" stroke={awake ? WILDS_INK.gold : WILDS_INK.mossLight} strokeWidth="4" strokeLinecap="round" />
        <path d="M760 296 C780 280 820 280 840 296" fill="none" stroke={WILDS_INK.moss} strokeWidth="9" strokeLinecap="round" />
      </g>
      {BRANCHES.map((b) => (
        <g key={b.id} style={{ transform: `rotate(${String(awake ? b.unfold : 0)}deg)`, transformOrigin: b.pivot, transition: fade }}>
          <g className={sway ? 'animate-realm-sway' : ''} style={{ transformOrigin: b.pivot, '--sway': '1.5deg' } as CSSProperties}>
            <Branch d={b.d} width={26} colour={WILDS_INK.bark} rim={WILDS_INK.moon} />
            <Branch d={b.twig} width={12} colour={WILDS_INK.bark} />
            <g data-branch={b.id}>
              {b.crown.map(([x, y], i) => (
                <Foliage key={`${b.id}-${String(i)}`} x={x} y={y} r={70} seed={x + y} tone={CANOPY} />
              ))}
            </g>
          </g>
        </g>
      ))}
      <g data-carvings={String(carvings)} style={{ opacity: carvings ? 1 : 0, transition: fade }}>
        {CARVINGS.map((y) => (
          <g key={`carve-${String(y)}`}>
            <Glow x={800} y={y} r={22} colour={WILDS_INK.runeLight} strength={0.9} />
            <path d={`M790 ${String(y)} l10 -10 l10 10 l-10 10 z`} fill="none" stroke={WILDS_INK.runeLight} strokeWidth="2.5" />
          </g>
        ))}
      </g>
      <g data-canopy-glints={String(glints)} style={{ opacity: glints ? 1 : 0, transition: fade }}>
        {GLINTS.map((g, i) => (
          <g key={`glint-${String(i)}`}>
            <circle cx={g.x} cy={g.y} r="9" fill={WILDS_INK.gold} opacity="0.25" />
            <circle cx={g.x} cy={g.y} r="3.5" fill={WILDS_INK.gold} />
          </g>
        ))}
      </g>
      <g data-golden-leaves={String(awake)} style={{ opacity: awake ? 1 : 0, transition: fade }}>
        {GOLD_LEAVES.map((l, i) => (
          <path key={`gold-${String(i)}`} d="M0 8C0 3 4 0 10 0c0 5-4 8-10 8z" fill={WILDS_INK.gold} transform={`translate(${l.x.toFixed(0)} ${l.y.toFixed(0)}) rotate(${l.turn.toFixed(0)})`} />
        ))}
      </g>
      {falling
        ? GOLD_LEAVES.slice(0, 6).map((l, i) => (
            <g key={`fall-${String(i)}`} className="animate-realm-leaf-drift" style={{ animationDelay: `${String(-i * 1.3)}s`, '--drift-y': '110px' } as CSSProperties}>
              <path data-falling-leaf="" d="M0 8C0 3 4 0 10 0c0 5-4 8-10 8z" fill={WILDS_INK.gold} transform={`translate(${l.x.toFixed(0)} ${(l.y + 160).toFixed(0)})`} />
            </g>
          ))
        : null}
    </svg>
  )
}
