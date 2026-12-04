import { seededRandom } from '@core/realm/performance'

import { WILDS_INK } from '../../content/palette'
import { Glow, Rock } from '../art/forestKit'
import { StartMarker } from './StartMarker'
import { TRAIL_D, trailPoints } from './trailGeometry'
import type { TrailPoint } from './trailGeometry'

const STONES = trailPoints([8, 7, 5])
const PRINTS = trailPoints([5, 4, 3])
const random = seededRandom(31)
const JITTER = STONES.map(() => Array.from({ length: 6 }, () => (random() - 0.5) * 0.18))

/** One stone slab: a lit top, a darker side for depth, a soft shadow and a moss patch. */
function Slab({ p, jitter, lit, i }: { p: TrailPoint; jitter: number[]; lit: boolean; i: number }) {
  const w = 66 * p.scale
  const l = 34 * p.scale
  const pts = [
    [-w / 2, -l * (0.3 + jitter[0])],
    [-w * (0.2 + jitter[1]), -l / 2],
    [w * (0.25 + jitter[2]), -l / 2],
    [w / 2, -l * (0.2 + jitter[3])],
    [w * (0.35 + jitter[4]), l / 2],
    [-w * (0.3 + jitter[5]), l / 2],
  ]
  const d = `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`
  // Slabs lie across the path: their long side is perpendicular to travel.
  const place = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.angle + 90).toFixed(1)})`
  const depth = 7 * p.scale
  return (
    <g data-slab={i}>
      <ellipse cx={p.x} cy={p.y + depth + 4} rx={w * 0.62} ry={l * 0.5} fill={WILDS_INK.bark} opacity="0.55" />
      <path d={d} transform={`translate(0 ${depth.toFixed(1)}) ${place}`} fill={WILDS_INK.bark} />
      <path d={d} transform={place} fill={i % 3 === 1 ? WILDS_INK.steel : WILDS_INK.rock} stroke={lit ? WILDS_INK.gold : WILDS_INK.mistLight} strokeOpacity={lit ? 0.9 : 0.35} strokeWidth={lit ? 2.5 : 1.5} />
      <path d={`M${(-w * 0.32).toFixed(1)} ${(-l * 0.28).toFixed(1)} Q0 ${(-l * 0.52).toFixed(1)} ${(w * 0.3).toFixed(1)} ${(-l * 0.3).toFixed(1)}`} transform={place} fill="none" stroke={WILDS_INK.ghost} strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
      {i % 2 === 0 ? <ellipse cx={p.x - w * 0.18} cy={p.y + l * 0.12} rx={w * 0.14} ry={l * 0.16} fill={WILDS_INK.moss} opacity="0.75" /> : null}
      <circle cx={p.x + w * 0.12} cy={p.y - l * 0.05} r={1.6 * p.scale} fill={WILDS_INK.bark} opacity="0.6" />
      {lit ? <Glow x={p.x} y={p.y} r={w * 0.8} colour={WILDS_INK.gold} strength={0.35} /> : null}
    </g>
  )
}

/** A golden pawprint pointing the way. */
function Print({ p, side, lit }: { p: TrailPoint; side: 1 | -1; lit: boolean }) {
  const s = p.scale
  return (
    <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.angle + 90).toFixed(1)}) translate(${String(side * 18 * s)} 0)`} opacity={lit ? 0.8 : 0.45}>
      <ellipse cx="0" cy="2" rx={4 * s} ry={5 * s} fill={WILDS_INK.gold} />
      {[-4, 0, 4].map((dx) => (
        <circle key={dx} cx={dx * s} cy={-6 * s} r={1.8 * s} fill={WILDS_INK.gold} />
      ))}
    </g>
  )
}

/** A chevron on the trail showing the direction of travel. */
function Chevron({ p }: { p: TrailPoint }) {
  const s = p.scale * 12
  return <path d={`M${String(-s * 0.6)} ${String(-s)} L${String(s * 0.5)} 0 L${String(-s * 0.6)} ${String(s)}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)})`} fill="none" stroke={WILDS_INK.amberLight} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
}

/** A short stone post with a glowing rune, marking the trail. */
function RunePost({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Glow x={x} y={y - 30} r={30} colour={WILDS_INK.cyan} strength={0.6} />
      <path d={`M${String(x - 9)} ${String(y)} V${String(y - 40)} Q${String(x)} ${String(y - 50)} ${String(x + 9)} ${String(y - 40)} V${String(y)} Z`} fill={WILDS_INK.rock} stroke={WILDS_INK.bark} strokeWidth="2" />
      <path d={`M${String(x - 4)} ${String(y - 32)} l4 -6 l4 6 l-4 6 z`} fill="none" stroke={WILDS_INK.cyan} strokeWidth="2" />
    </g>
  )
}

export interface StoneTrailProps {
  lit: boolean
  animate: boolean
  fade: string
}

/** L4: the stone trail from START HERE to the tree, with its guides, Salem's boulder and the firefly branch. */
export function StoneTrail({ lit, animate, fade }: StoneTrailProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-stone-trail="">
      {/* The worn earth the slabs sit in */}
      <path d={TRAIL_D} fill="none" stroke={WILDS_INK.bark} strokeOpacity="0.7" strokeWidth="70" strokeLinecap="round" />
      <path d={TRAIL_D} fill="none" stroke={WILDS_INK.forest} strokeWidth="54" strokeLinecap="round" />
      <g data-path-glow={String(lit)} style={{ opacity: lit ? 1 : 0, transition: fade }}>
        <path d={TRAIL_D} fill="none" stroke={WILDS_INK.gold} strokeOpacity="0.3" strokeWidth="40" strokeLinecap="round" />
      </g>
      {STONES.map((p, i) => (
        <Slab key={`slab-${String(i)}`} p={p} jitter={JITTER[i]} lit={lit} i={i} />
      ))}
      {PRINTS.map((p, i) => (
        <Print key={`print-${String(i)}`} p={p} side={i % 2 ? 1 : -1} lit={lit} />
      ))}
      {[STONES[1], STONES[5], STONES[9], STONES[13]].map((p, i) => (
        <Chevron key={`chev-${String(i)}`} p={p} />
      ))}
      <RunePost x={700} y={620} />
      <RunePost x={985} y={560} />
      <RunePost x={760} y={440} />
      {/* Three floating rune rings */}
      {[
        [600, 560],
        [1030, 610],
        [690, 300],
      ].map(([x, y], i) => (
        <g key={`rune-${String(i)}`} className={animate ? 'animate-realm-bob' : ''} style={{ animationDelay: `${String(-i * 1.2)}s` }}>
          <ellipse cx={x} cy={y} rx="22" ry="8" fill="none" stroke={WILDS_INK.runeLight} strokeWidth="2.5" opacity="0.8" />
        </g>
      ))}
      {/* The low branch where the fireflies rest (firefly-sequence hotspot, 920, 470) */}
      <g data-firefly-branch="">
        <path d="M1090 420 C1030 430 980 450 930 480 C912 490 900 500 890 512" fill="none" stroke={WILDS_INK.bark} strokeWidth="12" strokeLinecap="round" />
        {[
          [1010, 436],
          [960, 458],
          [935, 486],
        ].map(([x, y]) => (
          <ellipse key={`leaf-${String(x)}`} cx={x} cy={y - 10} rx="14" ry="7" fill={WILDS_INK.teal} transform={`rotate(-25 ${String(x)} ${String(y - 10)})`} />
        ))}
        {[
          [985, 470],
          [945, 500],
          [1040, 450],
        ].map(([x, y]) => (
          <g key={`dim-${String(x)}`}>
            <circle cx={x} cy={y} r="10" fill={WILDS_INK.gold} opacity="0.18" />
            <circle cx={x} cy={y} r="3" fill={WILDS_INK.gold} opacity="0.7" />
          </g>
        ))}
      </g>
      {/* Salem's mossy boulder beside the trail */}
      <Rock x={940} y={742} w={210} h={60} seed={12} tone={{ dark: WILDS_INK.bark, mid: WILDS_INK.rock, light: WILDS_INK.mistLight }} moss={WILDS_INK.moss} />
      <StartMarker animate={animate} />
    </svg>
  )
}
