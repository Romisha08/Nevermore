import { useMemo } from 'react'
import type { CSSProperties } from 'react'

import type { EnvironmentProps } from '@core/realm/types'

import { VillagerFigure } from '../../characters/VillagerFigure'
import { HEARTH_INK as I } from '../../content/palette'
import { HUB, f } from '../art/artIds'
import { streetCobbles } from '../art/cobbles'
import { DUSK_INKS } from '../art/inks'
import { GasLamp } from '../art/Scenery'
import { VictorianHouse } from '../art/VictorianHouse'
import { CatWindow } from './Curiosities'
import type { HearthWorld, MotionBudget } from './world'

// The near layers (design §5.6, L4 to L7): the hand-laid cobbled street with its villagers, the
// tall crooked houses leaning in on both sides, gas lamps and flower boxes at the edges, the fog,
// the moonlight and the vignette.

const SVG = { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMid slice', className: 'absolute inset-0 h-full w-full' } as const
const K = DUSK_INKS
const BLOOMS = [I.dustyRose, I.candle, I.parchmentMid] as const
const STONE = [I.stone, I.stoneLight, I.plasterShade] as const

/** One cobble as two arcs, for joining many into a single path. */
const cobblePath = (c: { x: number; y: number; rx: number; ry: number }) => `M${f(c.x - c.rx)} ${f(c.y)} a${f(c.rx)} ${f(c.ry)} 0 1 0 ${f(c.rx * 2)} 0 a${f(c.rx)} ${f(c.ry)} 0 1 0 ${f(-c.rx * 2)} 0`

/** The street toward the viewer, a string of lanterns (kindness-choice) and the villagers. */
export function StreetLevel({ world, motion, still }: { world: HearthWorld; motion: MotionBudget; still: boolean }) {
  const cobbles = useMemo(() => streetCobbles({ top: 676, bottom: 900, topLeft: 560, topRight: 1040, bottomLeft: 150, bottomRight: 1450, rows: 14, seed: 7 }), [])
  return (
    <svg {...SVG} data-hh-street="">
      <defs>
        <linearGradient id="hh-street-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.glow} stopOpacity="0.12" />
          <stop offset="1" stopColor={I.ink} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <path d="M560 668 L1040 668 L1460 900 H140 Z" fill={I.stoneDark} />
      {/* Each shade of stone is one path of many cobbles, so hundreds of stones stay cheap to draw */}
      {STONE.map((fill, shade) => (
        <path key={`cobbles-${String(shade)}`} data-hh-cobbles={shade} d={cobbles.filter((c) => c.shade === shade).map(cobblePath).join(' ')} fill={fill} />
      ))}
      <path d={cobbles.map((c) => `M${f(c.x - c.rx * 0.6)} ${f(c.y - c.ry * 0.3)} q${f(c.rx * 0.6)} ${f(-c.ry * 0.5)} ${f(c.rx * 1.2)} 0`).join(' ')} stroke={I.parchmentMid} strokeOpacity="0.18" strokeWidth="1.2" fill="none" />
      <path d="M560 668 L1040 668 L1460 900 H140 Z" fill="url(#hh-street-shade)" />
      {/* Kerbs and a gutter along both sides */}
      <path d="M560 668 L140 900 M1040 668 L1460 900" stroke={I.stoneLight} strokeWidth="10" opacity="0.6" />
      <path d="M576 670 L190 900 M1024 670 L1410 900" stroke={I.ink} strokeWidth="3" opacity="0.4" />
      {/* Puddles holding the windows' warm light */}
      {[
        [640, 760, 70],
        [960, 820, 90],
        [760, 870, 60],
      ].map(([x, y, rx]) => (
        <g key={`puddle-${String(x)}`}>
          <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.18} fill={I.water} opacity="0.7" />
          <ellipse cx={x - rx * 0.2} cy={y - 2} rx={rx * 0.35} ry={rx * 0.05} fill={I.glow} opacity="0.4" />
        </g>
      ))}
      {world.fountainFlowing ? (
        <g data-hh-lantern-string="">
          <path d="M330 300 Q800 380 1270 300" fill="none" stroke={I.iron} strokeWidth="2.5" />
          {Array.from({ length: 9 }, (_, k) => {
            const t = (k + 0.5) / 9
            const x = 330 + t * 940
            const y = 300 + Math.sin(t * Math.PI) * 52
            return (
              <g key={`sl-${String(k)}`}>
                <circle cx={x} cy={y + 12} r="20" fill={I.glow} opacity="0.22" />
                <path d={`M${f(x)} ${f(y)} v4`} stroke={I.iron} strokeWidth="1.5" />
                <path d={`M${f(x - 7)} ${f(y + 4)} h14 l-2 16 h-10 Z`} fill={k % 2 ? I.candle : I.amberLight} stroke={I.iron} strokeWidth="1.5" />
              </g>
            )
          })}
        </g>
      ) : null}
      {/* Wren at the square's edge (What Are They Feeling?), standing apart until the village wakes */}
      <VillagerFigure id="wren" x={700} y={668} scale={0.5} expression={world.awake ? 'happy' : 'lonely'} still={still} />
      <Walkers count={motion.walkers} awake={world.awake} still={still} />
      {world.radiant && motion.floatingLanterns > 0 ? <RisingLanterns count={motion.floatingLanterns} /> : null}
    </svg>
  )
}

/** Villagers walking slowly along the street (at most 3, 30 s per trip); facing away at level 0. */
function Walkers({ count, awake, still }: { count: number; awake: boolean; still: boolean }) {
  const who = ['hester', 'tobias', 'ferris'] as const
  return (
    <g data-hh-walkers={count}>
      {who.slice(0, Math.max(count, still ? 3 : 0)).map((id, i) => (
        <g key={id} className={count > 0 ? 'animate-ship-sail' : undefined} style={{ '--sail-dx': `${String(i % 2 ? -140 : 140)}px`, '--sail-dy': '0px', animationDuration: '30s', animationDelay: `${String(-i * 9)}s` } as CSSProperties}>
          <VillagerFigure id={id} x={480 + i * 300} y={740 + (i % 2) * 40} scale={0.56} expression={awake ? 'happy' : 'calm'} flip={!awake && i % 2 === 0} still={still} />
        </g>
      ))}
    </g>
  )
}

/** Level 3: floating paper lanterns rise from the square into the sky, one by one, slowly. */
function RisingLanterns({ count }: { count: number }) {
  return (
    <g data-hh-rising-lanterns={count}>
      {Array.from({ length: count }, (_, k) => {
        const x = 650 + k * 100
        const y = 300 - (k % 2) * 70
        return (
          <g key={`rise-${String(k)}`} className="animate-realm-bob-slow" style={{ '--bob': '-40px', animationDelay: `${String(-k * 2)}s` } as CSSProperties}>
            <circle cx={x} cy={y} r="30" fill={I.glow} opacity="0.22" />
            <path d={`M${f(x - 11)} ${f(y - 14)} Q${f(x)} ${f(y - 20)} ${f(x + 11)} ${f(y - 14)} L${f(x + 9)} ${f(y + 12)} Q${f(x)} ${f(y + 16)} ${f(x - 9)} ${f(y + 12)} Z`} fill={I.amberLight} />
            <path d={`M${f(x - 10)} ${f(y - 2)} H${f(x + 10)}`} stroke={I.candle} strokeWidth="1.5" />
          </g>
        )
      })}
    </g>
  )
}

/** Which near-house windows are lit: three at level 0, more as the village recovers. */
function nearLit(i: number, world: HearthWorld): boolean {
  return i < 3 || world.awake || (world.housesLit && i < 5)
}

/** The tall crooked houses leaning in on both sides of the street; lit windows breathe softly. */
export function NearHouses({ world, breathing, poke, still }: { world: HearthWorld; breathing: number; poke: EnvironmentProps['poke']; still: boolean }) {
  // Lit order alternates sides, so even at level 0 both sides of the street have a light on.
  const L = [0, 2, 4]
  const R = [1, 3, 5]
  const win = (order: number, x: number, y: number, w: number, h: number, extra: { arch?: boolean; shutters?: boolean; box?: boolean } = {}) => ({ x, y, w, h, lit: nearLit(order, world), ...extra })
  return (
    <svg {...SVG} data-hh-near-houses="">
      <g>
        <VictorianHouse
          x={-70}
          base={910}
          w={470}
          h={620}
          breathe={breathing > 0}
          roof="steep"
          roofH={300}
          lean={2.5}
          inks={K}
          prefix={HUB}
          timber
          chimneys={[0.25]}
          windows={[win(L[0], 0.36, 0.08, 0.18, 0.15, { shutters: true, box: true }), win(L[1], 0.2, 0.34, 0.2, 0.15, { arch: true }), win(L[2], 0.52, 0.56, 0.24, 0.13, { box: true })]}
          door={{ x: 0.62, w: 0.16 }}
          balcony={{ y: 0.3, x0: 0.14, x1: 0.48 }}
          ivy="right"
          sign="right"
          blooms={BLOOMS}
          windowTag="hh-near-window"
          seed={51}
        />
        <CatWindow poke={poke} still={still} />
        <VictorianHouse
          x={1292}
          base={910}
          w={400}
          h={600}
          breathe={breathing > 0}
          roof="gable"
          roofH={260}
          lean={-2.5}
          inks={K}
          prefix={HUB}
          timber
          chimneys={[0.7]}
          windows={[win(R[0], 0.42, 0.08, 0.18, 0.15, { shutters: true }), win(R[1], 0.6, 0.34, 0.2, 0.15, { arch: true, box: true }), win(R[2], 0.3, 0.58, 0.22, 0.13, { shutters: true })]}
          door={{ x: 0.22, w: 0.16 }}
          dormer={{ x: 0.5, lit: world.awake }}
          ivy="left"
          blooms={BLOOMS}
          windowTag="hh-near-window"
          seed={52}
        />
      </g>
    </svg>
  )
}

/** Gas lamps and flower boxes at the screen edges (the foreground rects in layout.ts). */
export function Foreground() {
  return (
    <svg {...SVG} data-hh-foreground="">
      <GasLamp x={90} base={905} h={560} k={K} />
      <GasLamp x={1510} base={905} h={560} k={K} />
      {[0, 1300].map((x) => (
        <g key={`box-${String(x)}`}>
          <rect x={x} y="826" width="300" height="74" fill={`url(#${HUB}-planks)`} />
          <rect x={x} y="820" width="300" height="10" fill={I.timberLight} />
          {Array.from({ length: 9 }, (_, k) => (
            <g key={`fb-${String(k)}`}>
              <ellipse cx={x + 18 + k * 33} cy={818} rx="14" ry="8" fill={k % 2 ? I.leaf : I.leafLight} />
              <circle cx={x + 14 + k * 33} cy={808 - (k % 3) * 6} r="9" fill={BLOOMS[k % BLOOMS.length]} />
              <circle cx={x + 14 + k * 33} cy={808 - (k % 3) * 6} r="3" fill={I.candle} />
            </g>
          ))}
          <path d={`M${String(x + 40)} 830 q-6 30 4 60 M${String(x + 220)} 830 q8 26 -2 54`} stroke={I.ivy} strokeWidth="3" fill="none" />
        </g>
      ))}
    </svg>
  )
}

/** Soft fog in bands between the layers; it drifts slowly (45 s) unless the scene is still. */
export function FogBand({ y, h, opacity, drift }: { y: number; h: number; opacity: number; drift: boolean }) {
  return (
    <div aria-hidden="true" data-hh-fog="" className={`pointer-events-none absolute inset-0 ${drift ? 'animate-fog-drift' : ''}`}>
      <svg {...SVG}>
        <defs>
          <linearGradient id={`hh-fog-${String(y)}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={I.moon} stopOpacity="0" />
            <stop offset="0.5" stopColor={I.moon} stopOpacity={opacity} />
            <stop offset="1" stopColor={I.moon} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="-160" y={y - h / 2} width="1920" height={h} fill={`url(#hh-fog-${String(y)})`} />
      </svg>
    </div>
  )
}

export function Vignette() {
  return (
    <svg {...SVG} data-hh-vignette="">
      <defs>
        <radialGradient id="hh-vignette" cx="0.5" cy="0.6" r="0.72">
          <stop offset="0.5" stopColor={I.night} stopOpacity="0" />
          <stop offset="1" stopColor={I.night} stopOpacity="0.7" />
        </radialGradient>
        <radialGradient id="hh-pool" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={I.glow} stopOpacity="0.18" />
          <stop offset="1" stopColor={I.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hh-moonbeam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.moon} stopOpacity="0.12" />
          <stop offset="1" stopColor={I.moon} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M1200 0 L1300 0 L900 700 L640 700 Z" fill="url(#hh-moonbeam)" />
      <ellipse cx="800" cy="640" rx="440" ry="170" fill="url(#hh-pool)" />
      <rect width="1600" height="900" fill="url(#hh-vignette)" />
    </svg>
  )
}
