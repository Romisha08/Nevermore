import { THORNVEIL_INK as I } from '../../content/palette'
import { Glow, GlowDef } from './kit'

// L0 and L1: the moonlit sky, the far forest, and the Grand Conservatory, the realm's landmark.

const STARS = [
  [90, 70], [210, 150], [330, 60], [460, 120], [560, 40], [700, 90], [960, 60], [1060, 130],
  [1250, 50], [1420, 110], [1530, 60], [150, 230], [1480, 220], [620, 180], [1000, 200],
] as const

/** L0: deep teal night, a large moon high on the right, a few stars and thin cloud. */
export function Sky({ awake }: { awake: boolean }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-sky="">
      <defs>
        <linearGradient id="tv-env-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.skyDeep} />
          <stop offset="0.45" stopColor={I.skyMid} />
          <stop offset="0.75" stopColor={I.tealDeep} />
          <stop offset="1" stopColor={I.forestDeep} />
        </linearGradient>
        <GlowDef id="tv-env-moon" colour={I.moon} strength={0.55} />
      </defs>
      <rect width="1600" height="900" fill="url(#tv-env-sky)" />
      {STARS.map(([x, y], i) => (
        <circle key={`s-${String(i)}`} cx={x} cy={y} r={i % 4 === 0 ? 2.2 : 1.4} fill={I.moon} opacity={i % 3 === 0 ? 0.8 : 0.5} />
      ))}
      <Glow x={1220} y={130} r={awake ? 230 : 190} id="tv-env-moon" />
      <circle cx={1220} cy={130} r={58} fill={I.moon} />
      <circle cx={1204} cy={118} r={9} fill={I.stoneLight} opacity="0.25" />
      <circle cx={1238} cy={146} r={6} fill={I.stoneLight} opacity="0.2" />
      <path d="M980 170 C1060 150 1140 168 1210 160 C1280 152 1350 172 1420 160" fill="none" stroke={I.moon} strokeWidth="10" strokeLinecap="round" opacity="0.08" />
      <path d="M180 120 C260 104 340 120 420 112" fill="none" stroke={I.moon} strokeWidth="8" strokeLinecap="round" opacity="0.06" />
    </svg>
  )
}

/** A twisted tree silhouette for the far forest, base at (x, y). */
function FarTree({ x, y, h, flip = false }: { x: number; y: number; h: number; flip?: boolean }) {
  const s = h / 300
  return (
    <g transform={`translate(${String(x)} ${String(y)}) scale(${String(flip ? -s : s)} ${String(s)})`}>
      <path d="M-14 0 C-8 -80 -36 -140 -6 -210 C10 -250 -16 -280 6 -300 L16 -296 C0 -270 24 -240 10 -205 C-12 -140 14 -80 14 0 Z" fill={I.forestDeep} />
      <path d="M0 -200 C40 -220 60 -250 96 -252 M-4 -250 C-44 -270 -60 -296 -94 -300" fill="none" stroke={I.forestDeep} strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="90" cy="-262" rx="70" ry="36" fill={I.tealDeep} />
      <ellipse cx="-92" cy="-306" rx="74" ry="38" fill={I.tealDeep} />
      <ellipse cx="4" cy="-312" rx="60" ry="30" fill={I.forestDeep} />
    </g>
  )
}

/** L1: the far forest and hills in haze, behind the glasshouse. */
export function FarForest() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-far="">
      <path d="M0 430 C180 360 340 380 520 350 C700 320 900 330 1080 350 C1260 370 1420 340 1600 380 V900 H0 Z" fill={I.tealDeep} opacity="0.85" />
      <FarTree x={120} y={430} h={300} />
      <FarTree x={300} y={410} h={250} flip />
      <FarTree x={440} y={390} h={200} />
      <FarTree x={1160} y={395} h={210} flip />
      <FarTree x={1320} y={410} h={260} />
      <FarTree x={1490} y={420} h={300} flip />
      <path d="M0 470 C200 430 400 450 600 420 C800 400 1000 410 1200 430 C1400 450 1500 430 1600 440 V900 H0 Z" fill={I.forestDeep} />
    </svg>
  )
}

const HALL_PANES = Array.from({ length: 13 }, (_, k) => 572 + k * 36)
const DOME_RIBS = [-70, -50, -30, -10, 10, 30, 50, 70]
const ARCHES = [596, 668, 740, 860, 932, 1004]

/** The Grand Conservatory (L1): stone plinth, a glass hall with iron arches, two wings and the great dome. */
export function Conservatory({ awake, glow }: { awake: boolean; glow: boolean }) {
  const glass = awake ? 0.55 : 0.42
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-thornveil-conservatory="" data-awake={String(awake)}>
      <defs>
        <GlowDef id="tv-env-hall" colour={I.amberLight} strength={awake ? 0.7 : 0.45} />
        <linearGradient id="tv-env-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.teal} />
          <stop offset="1" stopColor={I.emerald} />
        </linearGradient>
        <linearGradient id="tv-env-plinth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.stone} />
          <stop offset="1" stopColor={I.stoneDark} />
        </linearGradient>
      </defs>
      {glow ? <Glow x={800} y={270} r={420} ry={230} id="tv-env-hall" /> : null}
      {/* Wings with pitched glass roofs */}
      <g stroke={I.gold} strokeWidth="2" strokeLinejoin="round">
        <path d="M456 372 V300 L512 250 L568 300 V372 Z" fill="url(#tv-env-glass)" fillOpacity={glass} />
        <path d="M1032 372 V300 L1088 250 L1144 300 V372 Z" fill="url(#tv-env-glass)" fillOpacity={glass} />
      </g>
      <g stroke={I.gold} strokeWidth="1" opacity="0.7">
        {[476, 498, 520, 542].map((x) => (
          <path key={`wl-${String(x)}`} d={`M${String(x)} ${String(x < 512 ? 300 - (x - 456) * 0.7 : 300 - (568 - x) * 0.7)} V372`} />
        ))}
        {[1052, 1074, 1096, 1118].map((x) => (
          <path key={`wr-${String(x)}`} d={`M${String(x)} ${String(x < 1088 ? 300 - (x - 1032) * 0.7 : 300 - (1144 - x) * 0.7)} V372`} />
        ))}
        <path d="M456 320 H568 M1032 320 H1144" />
      </g>
      {/* The main hall */}
      <rect x={560} y={256} width={480} height={116} fill="url(#tv-env-glass)" fillOpacity={glass + 0.05} stroke={I.gold} strokeWidth="2.5" />
      <g stroke={I.gold} strokeWidth="1.2" opacity="0.75">
        {HALL_PANES.map((x) => (
          <path key={`hp-${String(x)}`} d={`M${String(x)} 256 V372`} />
        ))}
        <path d="M560 300 H1040 M560 338 H1040" />
      </g>
      {/* Ornate iron arches along the facade */}
      <g fill="none" stroke={I.iron} strokeWidth="6">
        {ARCHES.map((x) => (
          <path key={`ar-${String(x)}`} d={`M${String(x - 30)} 372 V318 A30 30 0 0 1 ${String(x + 30)} 318 V372`} />
        ))}
      </g>
      <g fill="none" stroke={I.gold} strokeWidth="1.5" opacity="0.8">
        {ARCHES.map((x) => (
          <path key={`ag-${String(x)}`} d={`M${String(x - 24)} 372 V320 A24 24 0 0 1 ${String(x + 24)} 320 V372`} />
        ))}
      </g>
      {/* Palms and ferns glowing behind the glass */}
      <g opacity="0.75">
        <path d="M640 372 V300 M640 300 C610 290 596 300 584 314 M640 300 C672 288 690 298 702 312 M640 304 C626 280 620 266 612 256" stroke={I.mossLight} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M960 372 V300 M960 300 C930 290 916 300 904 314 M960 300 C992 288 1010 298 1022 312 M960 304 C974 280 980 266 988 256" stroke={I.mossLight} strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cx={720} cy={364} rx={42} ry={14} fill={I.moss} />
        <ellipse cx={880} cy={364} rx={42} ry={14} fill={I.moss} />
      </g>
      {/* The great dome with its ribs, a gallery ring and a lantern cupola */}
      <path d="M640 256 C640 150 720 104 800 100 C880 104 960 150 960 256 Z" fill="url(#tv-env-glass)" fillOpacity={glass} stroke={I.gold} strokeWidth="2.5" />
      <g fill="none" stroke={I.gold} strokeWidth="1.3" opacity="0.8">
        {DOME_RIBS.map((d) => (
          <path key={`dr-${String(d)}`} d={`M${String(800 + d * 2.2)} 256 C${String(800 + d * 1.9)} 180 ${String(800 + d * 0.9)} 120 800 100`} />
        ))}
        <path d="M652 210 C700 196 900 196 948 210 M668 166 C720 154 880 154 932 166" />
      </g>
      <rect x={630} y={250} width={340} height={10} fill={I.iron} stroke={I.gold} strokeWidth="1.5" />
      <path d="M776 100 V78 C776 66 824 66 824 78 V100 Z" fill={I.iron} stroke={I.gold} strokeWidth="2" />
      <path d="M800 66 V44" stroke={I.gold} strokeWidth="3" />
      <circle cx={800} cy={40} r={6} fill={I.glow} />
      {[512, 1088].map((x) => (
        <g key={`fin-${String(x)}`}>
          <path d={`M${String(x)} 250 V232`} stroke={I.gold} strokeWidth="2.5" />
          <circle cx={x} cy={228} r={4} fill={I.glow} />
        </g>
      ))}
      {/* Warm doors and a stone stair */}
      <path d="M776 372 V330 C776 312 824 312 824 330 V372 Z" fill={I.amberLight} opacity={awake ? 0.95 : 0.8} />
      <path d="M800 314 V372" stroke={I.gold} strokeWidth="1.5" />
      {/* The old stone plinth */}
      <rect x={440} y={370} width={720} height={26} fill="url(#tv-env-plinth)" />
      <path d="M440 370 H1160" stroke={I.stoneLight} strokeWidth="2" opacity="0.6" />
      {[480, 560, 640, 960, 1040, 1120].map((x) => (
        <rect key={`bl-${String(x)}`} x={x - 6} y={378} width={12} height={18} fill={I.stoneDark} opacity="0.6" />
      ))}
      <path d="M760 396 H840 L852 410 H748 Z" fill={I.stone} />
    </svg>
  )
}
