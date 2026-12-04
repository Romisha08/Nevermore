import { HEARTH_INK as I } from '../../content/palette'
import { ArtDefs } from '../art/ArtDefs'
import { HUB, f, seeded } from '../art/artIds'
import { DUSK_INKS, FAR_INKS, HILL_INKS } from '../art/inks'
import { MansionArt } from '../art/MansionArt'
import { hubMansionTransform, mansionWindowPath } from '../art/mansionGeometry'
import { TwistedTree } from '../art/Scenery'
import { VictorianHouse } from '../art/VictorianHouse'
import type { HearthWorld } from './world'

// The far layers (design §5.6, L0 to L2): the hushed moonlit sky, the great mansion on its low
// hill with the clock on its gable, and the far rooftops with chimneys and a stone bridge.

const SVG = { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMid slice', className: 'absolute inset-0 h-full w-full' } as const

export function Sky() {
  const r = seeded(11)
  const stars = Array.from({ length: 34 }, () => ({ x: r() * 1600, y: r() * 300, s: 0.8 + r() * 1.6 }))
  return (
    <svg {...SVG} data-hh-sky="">
      <ArtDefs prefix={HUB} inks={DUSK_INKS} />
      <defs>
        <linearGradient id="hh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.duskDeep} />
          <stop offset="0.55" stopColor={I.dusk} />
          <stop offset="1" stopColor={I.violet} />
        </linearGradient>
        <radialGradient id="hh-moon-halo">
          <stop offset="0" stopColor={I.moon} stopOpacity="0.45" />
          <stop offset="0.35" stopColor={I.moon} stopOpacity="0.12" />
          <stop offset="1" stopColor={I.moon} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#hh-sky)" />
      {stars.map((s, i) => (
        <circle key={`star-${String(i)}`} cx={s.x} cy={s.y} r={s.s} fill={I.moon} opacity={0.35 + (i % 3) * 0.15} />
      ))}
      <circle cx="1240" cy="120" r="230" fill="url(#hh-moon-halo)" />
      <circle cx="1240" cy="120" r="44" fill={I.moon} />
      <path d="M1222 104 a10 10 0 1 0 12 14 M1252 132 a6 6 0 1 0 6 -8" fill={I.stoneLight} opacity="0.25" />
      {[
        'M80 170 Q220 130 360 160 T640 150 Q560 186 380 182 T80 170 Z',
        'M900 230 Q1040 196 1180 222 T1500 214 Q1380 250 1200 246 T900 230 Z',
        'M480 70 Q600 44 720 64 T940 60 Q860 88 700 84 T480 70 Z',
      ].map((d, i) => (
        <path key={`cloud-${String(i)}`} d={d} fill={I.violet} opacity={0.55 - i * 0.1} />
      ))}
      {/* Far hills */}
      <path d="M0 360 C180 300 340 330 520 290 C680 258 920 262 1080 292 C1260 326 1420 300 1600 330 V900 H0 Z" fill={I.violet} opacity="0.7" />
    </svg>
  )
}

/** The mansion on its hill: the house the entrance approached. Its windows glow once awake. */
export function MansionOnHill({ world }: { world: HearthWorld }) {
  const lit = world.awake
  return (
    <svg {...SVG} data-hh-hub-mansion="" data-lit={String(lit)}>
      <path d="M380 330 C520 270 640 250 800 248 C960 250 1080 270 1220 330 V900 H380 Z" fill={I.roof} />
      <path d="M800 252 C790 280 830 300 812 330" stroke={I.stone} strokeWidth="6" fill="none" opacity="0.6" />
      <TwistedTree x={600} base={300} h={90} k={FAR_INKS} seed={5} />
      <TwistedTree x={1010} base={300} h={100} k={FAR_INKS} lean={-1} seed={6} />
      <g transform={hubMansionTransform()}>
        <MansionArt
          inks={HILL_INKS}
          prefix={HUB}
          pane={(w, i) => <path d={mansionWindowPath(w)} fill={lit || i % 5 === 0 ? I.candle : I.duskDeep} opacity={lit ? 1 : 0.85} />}
        />
      </g>
      <rect x="380" y="292" width="840" height="60" fill={I.moon} opacity="0.06" />
    </svg>
  )
}

/** The far rooftops: crooked houses in the haze, chimneys, a stone bridge over a stream. */
export function FarHouses({ smoke }: { smoke: number }) {
  const houses = [
    { x: 10, w: 110, h: 120, roof: 'steep' as const, lean: -2 },
    { x: 130, w: 130, h: 100, roof: 'gable' as const, lean: 1 },
    { x: 270, w: 100, h: 130, roof: 'mansard' as const, lean: 0 },
    { x: 380, w: 120, h: 96, roof: 'gable' as const, lean: 2 },
    { x: 1100, w: 120, h: 104, roof: 'gable' as const, lean: -2 },
    { x: 1230, w: 100, h: 132, roof: 'steep' as const, lean: 1 },
    { x: 1340, w: 130, h: 96, roof: 'hip' as const, lean: -1 },
    { x: 1480, w: 120, h: 120, roof: 'gable' as const, lean: 2 },
  ]
  const chimneys = [
    [175, 380],
    [1290, 360],
    [430, 400],
  ] as const
  return (
    <svg {...SVG} data-hh-far-houses="">
      {houses.map((hs, i) => (
        <VictorianHouse
          key={`far-${String(i)}`}
          x={hs.x}
          base={500}
          w={hs.w}
          h={hs.h}
          roof={hs.roof}
          lean={hs.lean}
          inks={FAR_INKS}
          prefix={HUB}
          windows={[
            { x: 0.2, y: 0.2, w: 0.18, h: 0.26, lit: i % 3 !== 1 },
            { x: 0.62, y: 0.24, w: 0.16, h: 0.22, lit: i % 2 === 0 },
          ]}
          seed={20 + i}
        />
      ))}
      {chimneys.map(([x, y], i) =>
        i < smoke ? <ellipse key={`smoke-${String(x)}`} cx={x} cy={y} rx="12" ry="9" fill={I.stoneLight} opacity="0.45" className="animate-steam-rise" style={{ animationDelay: `${String(-i * 2)}s` }} /> : null,
      )}
      {/* A small stone bridge over the stream, on the right */}
      <path d="M1080 540 H1320" stroke={I.water} strokeWidth="18" />
      <path d="M1080 534 H1320" stroke={I.waterLight} strokeWidth="2" opacity="0.5" />
      <path d={`M1110 540 Q1200 ${f(470)} 1290 540 L1290 520 Q1200 ${f(456)} 1110 520 Z`} fill={`url(#${HUB}-stones)`} stroke={I.stoneDark} strokeWidth="2" />
      <path d="M1110 518 Q1200 452 1290 518" fill="none" stroke={I.iron} strokeWidth="3" />
    </svg>
  )
}
