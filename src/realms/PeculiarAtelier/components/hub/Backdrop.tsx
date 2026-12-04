import type { CSSProperties, ReactNode } from 'react'

import type { ColourId } from '../../content/colours'
import { HUB_INK as I } from '../../content/palette'
import { PatternDef } from '../art/Pattern'

// The far layers of the Peculiar Atelier (design §5.5): L0 the dusky sky, L1 floating islands and
// far airships, L2 the glass observatory dome and towers with spiralling pipes, L3 the mid
// airships, scaffolding and the Grand Inventorium. Decorative (aria-hidden), transform and
// opacity only. Silhouettes: diagonals, balloons, spirals and mismatched shapes.

export function Layer({ name, children }: { name: string; children: ReactNode }) {
  return (
    <svg aria-hidden="true" data-atelier-layer={name} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full overflow-visible">
      {children}
    </svg>
  )
}

const bob = (amount: number, delay: number): CSSProperties => ({ '--bob': `${String(amount)}px`, animationDelay: `${String(delay)}s` }) as CSSProperties

const STARS = [
  [120, 60], [260, 120], [380, 40], [470, 200], [640, 70], [720, 170], [900, 50], [980, 210], [1080, 90], [1180, 40], [1420, 70], [1500, 180], [1560, 40], [330, 250], [1120, 260],
] as const

/** L0: a dusky purple sky, stars, a low crescent and soft clouds. Lighter once the workshop is awake. */
export function Sky({ awake }: { awake: boolean }) {
  return (
    <Layer name="l0-sky">
      <defs>
        <linearGradient id="pa-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.plumNight} />
          <stop offset="0.55" stopColor={I.violetDeep} />
          <stop offset="1" stopColor={I.violet} />
        </linearGradient>
        <radialGradient id="pa-moon-glow">
          <stop offset="0" stopColor={I.cream} stopOpacity="0.45" />
          <stop offset="1" stopColor={I.cream} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#pa-sky)" />
      <rect width="1600" height="900" fill={I.dusk} opacity={awake ? 0.18 : 0} style={{ transition: 'opacity 1.4s ease-out' }} />
      {STARS.map(([x, y]) => (
        <circle key={`star-${String(x)}`} cx={x} cy={y} r={x % 3 === 0 ? 2.2 : 1.5} fill={I.cream} opacity="0.7" />
      ))}
      {/* A low crescent on the upper right */}
      <circle cx="1300" cy="150" r="90" fill="url(#pa-moon-glow)" />
      <circle cx="1300" cy="150" r="42" fill={I.cream} />
      <circle cx="1320" cy="138" r="40" fill={I.violetDeep} />
      {/* Soft clouds */}
      {[
        [300, 200, 140],
        [860, 120, 180],
        [1240, 260, 150],
      ].map(([x, y, w]) => (
        <g key={`cloud-${String(x)}`} opacity="0.35" fill={I.dusk}>
          <ellipse cx={x} cy={y} rx={w} ry={22} />
          <ellipse cx={x + 40} cy={y - 16} rx={w * 0.5} ry={20} />
        </g>
      ))}
    </Layer>
  )
}

const ISLANDS = [
  { x: 200, y: 170, w: 110, delay: 0 },
  { x: 560, y: 120, w: 80, delay: 1.4 },
  { x: 1040, y: 160, w: 96, delay: 2.6 },
  { x: 1460, y: 300, w: 120, delay: 0.8 },
] as const

/** L1: four floating islands (bobbing 6 s) with tiny houses and trees, and two far airships. */
export function FloatingIslands({ animate }: { animate: boolean }) {
  return (
    <Layer name="l1-islands">
      {ISLANDS.map((s, k) => (
        <g key={`island-${String(k)}`} data-island={k} className={animate ? 'animate-realm-bob' : undefined} style={{ ...bob(-8, s.delay), animationDuration: '6s' }}>
          <path d={`M${String(s.x - s.w / 2)} ${String(s.y)} H${String(s.x + s.w / 2)} L${String(s.x + s.w * 0.12)} ${String(s.y + s.w * 0.55)} L${String(s.x - s.w * 0.1)} ${String(s.y + s.w * 0.4)} Z`} fill={I.stone} />
          <path d={`M${String(s.x - s.w / 2)} ${String(s.y)} H${String(s.x + s.w / 2)}`} stroke={I.dusk} strokeWidth="6" strokeLinecap="round" />
          {k % 2 === 0 ? (
            <g>
              <path d={`M${String(s.x - 14)} ${String(s.y - 2)} V${String(s.y - 22)} L${String(s.x - 2)} ${String(s.y - 34)} L${String(s.x + 10)} ${String(s.y - 22)} V${String(s.y - 2)} Z`} fill={I.woodDark} />
              <rect x={s.x - 6} y={s.y - 18} width="7" height="7" fill={I.amberLight} opacity="0.85" />
            </g>
          ) : (
            <g>
              <path d={`M${String(s.x + 6)} ${String(s.y - 2)} V${String(s.y - 20)}`} stroke={I.woodDark} strokeWidth="3" />
              <circle cx={s.x + 6} cy={s.y - 26} r="11" fill={I.dusk} />
            </g>
          )}
        </g>
      ))}
      {/* Two far airships, tiny and still */}
      <FarShip x={380} y={300} scale={0.5} />
      <FarShip x={1180} y={360} scale={0.4} />
    </Layer>
  )
}

function FarShip({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)}) scale(${String(scale)})`} opacity="0.6">
      <ellipse cx="0" cy="0" rx="70" ry="26" fill={I.dusk} />
      <rect x="-20" y="30" width="40" height="14" rx="4" fill={I.stone} />
      <path d="M-14 24 V30 M14 24 V30" stroke={I.stone} strokeWidth="3" />
    </g>
  )
}

/** L2: the glass observatory dome (its petals open at level 3), far towers and spiralling pipes. */
export function Observatory({ awake, radiant }: { awake: boolean; radiant: boolean }) {
  const petals = [-60, -30, 0, 30, 60]
  return (
    <Layer name="l2-observatory">
      {/* Far towers, left and right, with spiralling pipes */}
      <path d="M180 520 V300 L210 260 L240 300 V520 Z" fill={I.stone} />
      <path d="M1360 520 V280 L1390 230 L1420 280 V520 Z" fill={I.stone} />
      <path d="M244 500 C290 470 230 440 276 410 C322 380 262 350 308 320" fill="none" stroke={I.copperDark} strokeWidth="8" opacity="0.7" />
      <path d="M1356 480 C1310 450 1370 420 1324 390 C1278 360 1338 330 1292 300" fill="none" stroke={I.copperDark} strokeWidth="8" opacity="0.7" />
      {[330, 380, 430].map((y) => (
        <rect key={`tw-l-${String(y)}`} x="198" y={y} width="10" height="16" rx="3" fill={awake ? I.amberLight : I.violetDeep} opacity="0.9" />
      ))}
      {[310, 360, 410].map((y) => (
        <rect key={`tw-r-${String(y)}`} x="1384" y={y} width="10" height="16" rx="3" fill={awake ? I.amberLight : I.violetDeep} opacity="0.9" />
      ))}
      {/* The observatory: a stone drum and a glass dome with copper ribs */}
      <rect x="640" y="280" width="320" height="120" fill={I.stone} />
      <path d="M640 280 H960" stroke={I.copperDark} strokeWidth="6" />
      {[680, 740, 860, 920].map((x) => (
        <rect key={`ow-${String(x)}`} x={x - 10} y="310" width="20" height="34" rx="10" fill={awake ? I.amberLight : I.violetDeep} opacity="0.85" />
      ))}
      <g data-dome={radiant ? 'open' : 'closed'}>
        {radiant ? (
          petals.map((a) => (
            <path key={`petal-${String(a)}`} d="M800 280 C770 230 770 170 800 140 C830 170 830 230 800 280 Z" fill={I.glass} fillOpacity="0.55" stroke={I.copper} strokeWidth="3" transform={`rotate(${String(a * 1.4)} 800 280)`} />
          ))
        ) : (
          <g>
            <path d="M650 280 C650 180 950 180 950 280 Z" fill={I.glass} fillOpacity="0.4" stroke={I.copper} strokeWidth="4" />
            {[700, 750, 800, 850, 900].map((x) => (
              <path key={`rib-${String(x)}`} d={`M${String(x)} 280 C${String(x + (800 - x) * 0.3)} 230 ${String(800 + (x - 800) * 0.2)} 205 800 204`} fill="none" stroke={I.copper} strokeWidth="2.5" />
            ))}
          </g>
        )}
        <circle cx="800" cy="200" r="10" fill={awake ? I.glow : I.copperDark} />
      </g>
      {/* A long telescope pointing at the moon */}
      <path d="M860 230 L1000 160" stroke={I.copper} strokeWidth="14" strokeLinecap="round" />
    </Layer>
  )
}

/**
 * L3: the mid airships (one tethered with grey canvas that takes on the last colour mixed),
 * hanging signs, scaffolding and the Grand Inventorium (half-assembled until the workshop wakes).
 */
export function MidDistrict({ awake, coloured, colour, airships, animate }: { awake: boolean; coloured: boolean; colour: ColourId; airships: number; animate: boolean }) {
  return (
    <Layer name="l3-district">
      <defs>
        <PatternDef id="pa-canvas" colour={colour} size={26} />
      </defs>
      {/* Scaffolding on the left, with a beam the bell hangs from */}
      <path d="M300 300 V620 M480 300 V620 M300 300 H520 M300 420 H480 M300 300 L480 420 M300 420 L480 540" stroke={I.woodDark} strokeWidth="8" strokeLinecap="round" />
      {/* Hanging signs */}
      <g data-sign="atelier">
        <path d="M560 250 V276 M640 250 V276" stroke={I.copperDark} strokeWidth="2" />
        <rect x="548" y="276" width="104" height="34" rx="6" fill={I.woodLight} stroke={I.woodDark} strokeWidth="3" transform="rotate(-4 600 293)" />
        <path d="M572 296 C584 286 596 300 608 290 C618 284 626 296 630 292" fill="none" stroke={I.cream} strokeWidth="3" strokeLinecap="round" transform="rotate(-4 600 293)" />
      </g>
      <GrandInventorium awake={awake} animate={animate} />
      {/* The tethered airship on the right: grey canvas until colour is mixed */}
      <g data-airship="tethered" data-coloured={String(coloured)} style={{ transform: awake ? 'translateY(-40px)' : 'translateY(0)', transition: 'transform 1.6s ease-out' }}>
        <path d="M1260 470 C1270 520 1300 560 1320 600" stroke={I.copperDark} strokeWidth="2" strokeDasharray={awake ? '0' : '6 4'} opacity={awake ? 0 : 1} />
        <ellipse cx="1340" cy="380" rx="140" ry="54" fill={coloured ? 'url(#pa-canvas)' : I.grey} stroke={coloured ? I.copper : I.greyDark} strokeWidth="4" />
        <path d="M1210 380 H1470 M1240 352 C1300 340 1380 340 1440 352 M1240 408 C1300 420 1380 420 1440 408" fill="none" stroke={coloured ? I.cream : I.greyDark} strokeWidth="2" opacity="0.6" />
        <path d="M1480 380 L1510 350 V410 Z" fill={coloured ? I.copper : I.greyDark} />
        <path d="M1300 432 V452 M1380 432 V452" stroke={I.woodDark} strokeWidth="3" />
        <rect x="1290" y="450" width="100" height="32" rx="8" fill={I.wood} stroke={I.woodDark} strokeWidth="3" />
        {[1306, 1330, 1354].map((x) => (
          <rect key={`port-${String(x)}`} x={x} y="458" width="14" height="14" rx="7" fill={awake ? I.amberLight : I.violetDeep} />
        ))}
        <g transform="translate(1196 380)">
          <g className={awake && animate ? 'animate-realm-propeller' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
            <path d="M0 -30 C6 -10 6 10 0 30 C-6 10 -6 -10 0 -30 Z" fill={I.cream} stroke={I.copperDark} strokeWidth="2" />
          </g>
          <circle r="6" fill={I.copper} />
        </g>
      </g>
      {/* Small airships drifting slowly (60 s each way) */}
      {[
        { x: 140, y: 420, dx: 220, scale: 0.55 },
        { x: 1040, y: 230, dx: -200, scale: 0.45 },
        { x: 520, y: 180, dx: 160, scale: 0.38 },
      ]
        .slice(0, Math.max(airships, 0))
        .map((s, k) => (
          <g key={`ship-${String(k)}`} data-airship="drifting" className={animate ? 'animate-ship-sail' : undefined} style={{ '--sail-dx': `${String(s.dx)}px`, '--sail-dy': '0px', animationDuration: '60s', animationDelay: `${String(-k * 17)}s` } as CSSProperties}>
            <g transform={`translate(${String(s.x)} ${String(awake ? s.y - 30 : s.y)}) scale(${String(s.scale)})`}>
              <ellipse cx="0" cy="0" rx="90" ry="34" fill={I.rose} stroke={I.plum} strokeWidth="4" />
              <path d="M-90 0 H90" stroke={I.cream} strokeWidth="3" opacity="0.6" />
              <rect x="-30" y="40" width="60" height="22" rx="6" fill={I.wood} />
              <path d="M-20 32 V40 M20 32 V40" stroke={I.woodDark} strokeWidth="4" />
            </g>
          </g>
        ))}
    </Layer>
  )
}

/** The Grand Inventorium: a tall machine of gears, pipes and a funnel behind the workbench. */
function GrandInventorium({ awake, animate }: { awake: boolean; animate: boolean }) {
  const turning = awake && animate
  return (
    <g data-grand-inventorium={awake ? 'running' : 'half-built'}>
      <rect x="740" y="400" width="120" height="160" rx="10" fill={I.stone} stroke={I.copperDark} strokeWidth="4" />
      <path d="M760 400 L780 340 H820 L840 400 Z" fill={I.copperDark} />
      <path d="M800 340 V300" stroke={I.copper} strokeWidth="10" />
      <ellipse cx="800" cy="296" rx="22" ry="8" fill={I.copper} />
      {[0, 1].map((k) => (
        <g key={`gear-${String(k)}`} transform={`translate(${String(k === 0 ? 772 : 830)} ${String(k === 0 ? 450 : 500)})`}>
          <g className={turning ? 'animate-realm-gear-spin' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
            <circle r={k === 0 ? 24 : 18} fill="none" stroke={I.copper} strokeWidth="8" strokeDasharray="6 5" />
            <circle r={k === 0 ? 14 : 10} fill={I.copperDark} />
          </g>
        </g>
      ))}
      {/* The missing pieces: dotted outlines until the workshop wakes */}
      {awake ? (
        <g data-inventorium-pieces="assembled">
          <rect x="702" y="440" width="38" height="70" rx="8" fill={I.woodLight} stroke={I.woodDark} strokeWidth="3" />
          <rect x="860" y="430" width="40" height="60" rx="8" fill={I.woodLight} stroke={I.woodDark} strokeWidth="3" />
          <circle cx="800" cy="540" r="10" fill={I.glow} />
        </g>
      ) : (
        <g data-inventorium-pieces="missing" fill="none" stroke={I.dusk} strokeWidth="3" strokeDasharray="6 6">
          <rect x="702" y="440" width="38" height="70" rx="8" />
          <rect x="860" y="430" width="40" height="60" rx="8" />
        </g>
      )}
    </g>
  )
}
