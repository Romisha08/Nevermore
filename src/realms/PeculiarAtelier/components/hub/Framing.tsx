import type { CSSProperties } from 'react'

import type { ColourId } from '../../content/colours'
import { HUB_INK as I } from '../../content/palette'
import { PatternDef } from '../art/Pattern'
import { Layer } from './Backdrop'

// The near layers (design §5.5): L5 the sketch-covered wall edge with the mural and its paint
// corner (the district's painting corner), tool racks and a coat stand; L6 paint jars, rolled
// blueprints and gears at the bottom edge; L7 the vignette and the warm lamp pool.

/** L5: the mural wall takes on the last colour mixed once the Colour Alchemy is done. */
export function SideWalls({ coloured, colour, animate }: { coloured: boolean; colour: ColourId; animate: boolean }) {
  return (
    <Layer name="l5-walls">
      <defs>
        <PatternDef id="pa-mural" colour={colour} size={30} />
      </defs>
      {/* Left: the sketch-covered wall edge, the mural and an easel */}
      <path d="M0 340 L250 360 V700 L0 740 Z" fill={I.stone} />
      <g data-mural={coloured ? 'coloured' : 'grey'}>
        <path d="M30 396 L220 408 V620 L30 640 Z" fill={coloured ? 'url(#pa-mural)' : I.grey} stroke={coloured ? I.copper : I.greyDark} strokeWidth="5" />
        {/* The mural's picture: an airship over a spiral, painted on */}
        <ellipse cx="124" cy="470" rx="60" ry="24" fill={coloured ? I.cream : I.greyDark} opacity="0.75" />
        <path d="M80 560 C80 520 170 520 170 560 C170 590 110 594 110 566 C110 548 140 548 140 562" fill="none" stroke={coloured ? I.plum : I.greyDark} strokeWidth="6" strokeLinecap="round" />
      </g>
      {[[40, 360], [96, 352], [180, 366]].map(([x, y], k) => (
        <rect key={`sketch-${String(k)}`} x={x} y={y - 40} width="44" height="34" fill={I.cream} opacity="0.85" transform={`rotate(${String(k * 7 - 6)} ${String(x + 22)} ${String(y - 23)})`} />
      ))}
      <path d="M200 760 L240 610 L280 760 M240 610 V780" stroke={I.wood} strokeWidth="7" strokeLinecap="round" />
      <rect x="206" y="600" width="70" height="56" fill={I.cream} stroke={I.woodDark} strokeWidth="3" transform="rotate(-6 241 628)" />
      <path d="M220 636 C236 616 250 640 264 620" fill="none" stroke={I.rose} strokeWidth="5" strokeLinecap="round" transform="rotate(-6 241 628)" />
      {/* Right: a tool rack and a coat stand with a scarf that sways */}
      <path d="M1420 330 L1600 310 V760 L1420 720 Z" fill={I.stone} />
      <rect x="1440" y="380" width="140" height="10" rx="3" fill={I.woodDark} />
      {[1460, 1490, 1520, 1550].map((x, k) => (
        <path key={`tool-${String(x)}`} d={`M${String(x)} 390 V${String(440 + k * 10)}`} stroke={k % 2 ? I.moon : I.copper} strokeWidth="5" strokeLinecap="round" />
      ))}
      <path d="M1500 760 V520 M1470 760 H1530 M1480 530 L1500 520 L1520 530" stroke={I.wood} strokeWidth="7" strokeLinecap="round" />
      <g className={animate ? 'animate-realm-sway' : undefined} style={{ '--sway': '3deg', transformBox: 'fill-box', transformOrigin: '50% 0%' } as CSSProperties}>
        <path d="M1484 528 C1480 560 1490 590 1482 620 H1498 C1504 590 1496 560 1500 528 Z" fill={I.rose} />
      </g>
    </Layer>
  )
}

/** L6: paint jars and rolled blueprints in the bottom-left corner, gears in the bottom-right. */
export function Foreground({ animate }: { animate: boolean }) {
  return (
    <Layer name="l6-foreground">
      {[[30, 840, I.rose], [90, 856, I.amber], [150, 846, I.dusk], [204, 862, I.copper]].map(([x, y, c], k) => (
        <g key={`jar-${String(k)}`}>
          <rect x={(x as number) - 22} y={(y as number) - 40} width="44" height="56" rx="8" fill={I.glass} fillOpacity="0.5" stroke={I.cream} strokeWidth="2" />
          <rect x={(x as number) - 20} y={(y as number) - 20} width="40" height="34" rx="6" fill={c as string} />
          <rect x={(x as number) - 24} y={(y as number) - 48} width="48" height="10" rx="3" fill={I.copperDark} />
        </g>
      ))}
      <path d="M0 800 L120 790" stroke={I.cream} strokeWidth="14" strokeLinecap="round" opacity="0.85" />
      <path d="M0 800 L120 790" stroke={I.dusk} strokeWidth="2" strokeDasharray="6 6" />
      {[[1440, 850, 46], [1530, 820, 34], [1580, 880, 28]].map(([x, y, r], k) => (
        <g key={`fgear-${String(k)}`} transform={`translate(${String(x)} ${String(y)})`}>
          <g className={animate ? 'animate-realm-gear-spin' : undefined} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', animationDirection: k % 2 ? 'reverse' : 'normal' }}>
            <circle r={r} fill="none" stroke={I.copperDark} strokeWidth={r * 0.35} strokeDasharray="8 7" />
            <circle r={r * 0.5} fill={I.woodDark} stroke={I.copperDark} strokeWidth="4" />
          </g>
        </g>
      ))}
    </Layer>
  )
}

/** L7: a vignette, and the warm lamp pool on the workbench. */
export function Vignette({ awake }: { awake: boolean }) {
  return (
    <Layer name="l7-vignette">
      <defs>
        <radialGradient id="pa-vignette" cx="50%" cy="55%" r="70%">
          <stop offset="0.6" stopColor={I.night} stopOpacity="0" />
          <stop offset="1" stopColor={I.night} stopOpacity="0.6" />
        </radialGradient>
        <radialGradient id="pa-lamp">
          <stop offset="0" stopColor={I.amberLight} stopOpacity="0.28" />
          <stop offset="1" stopColor={I.amberLight} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="760" cy="640" rx={awake ? 420 : 300} ry={awake ? 200 : 150} fill="url(#pa-lamp)" />
      <rect width="1600" height="900" fill="url(#pa-vignette)" />
    </Layer>
  )
}
