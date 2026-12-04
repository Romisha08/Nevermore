import type { ReactNode } from 'react'

import { artIds } from './artIds'
import type { ArtInks } from './inks'
import { MANSION_CLOCK, MANSION_DOOR, MANSION_WINDOWS, mansionWindowPath } from './mansionGeometry'
import type { MansionWindow } from './mansionGeometry'

export interface MansionArtProps {
  inks: ArtInks
  prefix: string
  /** Draws one window's pane (lit or dark). Defaults to a dark pane. */
  pane?: (w: MansionWindow, index: number) => ReactNode
  /** The front door. Defaults to closed double doors. */
  door?: ReactNode
}

const windowPath = mansionWindowPath

/**
 * The great Victorian mansion (design §5.6, the entrance's focal point): two wings under mansard
 * roofs with dormers, round turrets with conical caps and finials, a tall central gable with the
 * clock, a belfry and spire, a carved porch on columns, wide steps and a stone foundation. Built
 * from layered paths and the kingdom's textures. Ancient and welcoming: open curves, no spikes.
 */
export function MansionArt({ inks: k, prefix, pane, door }: MansionArtProps) {
  const id = artIds(prefix)
  return (
    <g data-mansion-art="">
      <ellipse cx="800" cy="512" rx="330" ry="22" fill={k.ink} opacity="0.4" />
      {/* Belfry and spire behind the gable */}
      <path d="M776 46 V2 H824 V46 Z" fill={k.wall} stroke={k.ink} strokeOpacity="0.5" />
      <path d="M786 40 V14 Q800 4 814 14 V40 Z" fill={k.pane} />
      <path d="M770 4 L800 -64 L830 4 Z" fill={`url(#${id.shingles})`} stroke={k.roofShade} strokeWidth="2" />
      <circle cx="800" cy="-70" r="5" fill={k.iron} />
      {/* Wings */}
      {[
        { x: 520, w: 185 },
        { x: 895, w: 185 },
      ].map((wing) => (
        <g key={`wing-${String(wing.x)}`}>
          <rect x={wing.x} y="230" width={wing.w} height="250" fill={k.wall} />
          <rect x={wing.x} y="230" width={wing.w} height="250" fill={`url(#${id.shade})`} />
          <path d={`M${String(wing.x - 12)} 232 L${String(wing.x + 10)} 168 L${String(wing.x + wing.w - 10)} 168 L${String(wing.x + wing.w + 12)} 232 Z`} fill={`url(#${id.shingles})`} stroke={k.roofShade} strokeWidth="2" />
          <path d={`M${String(wing.x - 12)} 232 H${String(wing.x + wing.w + 12)}`} stroke={k.trim} strokeWidth="6" />
          <path d={`M${String(wing.x)} 318 H${String(wing.x + wing.w)}`} stroke={k.trim} strokeOpacity="0.7" strokeWidth="4" />
          <path d={`M${String(wing.x + 10)} 168 H${String(wing.x + wing.w - 10)}`} stroke={k.iron} strokeWidth="3" />
        </g>
      ))}
      {/* Turrets at the outer corners, with conical caps */}
      {[530, 1070].map((tx) => (
        <g key={`turret-${String(tx)}`}>
          <rect x={tx - 26} y="190" width="52" height="290" rx="4" fill={k.wall} stroke={k.ink} strokeOpacity="0.35" />
          <path d={`M${String(tx - 26)} 190 h52 v290 h-52 Z`} fill={`url(#${id.shade})`} />
          <path d={`M${String(tx - 34)} 194 Q${String(tx)} 120 ${String(tx)} 70 Q${String(tx)} 120 ${String(tx + 34)} 194 Z`} fill={`url(#${id.shingles})`} stroke={k.roofShade} strokeWidth="2" />
          <path d={`M${String(tx - 34)} 194 H${String(tx + 34)}`} stroke={k.trim} strokeWidth="5" />
          <circle cx={tx} cy="64" r="5" fill={k.iron} />
          <path d={`M${String(tx)} 70 V52`} stroke={k.iron} strokeWidth="2.5" />
        </g>
      ))}
      {/* Central block with its tall gable and the clock */}
      <rect x="690" y="150" width="220" height="330" fill={k.wall} />
      <path d="M676 156 Q720 96 800 34 Q880 96 924 156 Z" fill={`url(#${id.shingles})`} stroke={k.roofShade} strokeWidth="2.5" />
      <path d="M676 156 Q720 96 800 34 Q880 96 924 156" fill="none" stroke={k.trim} strokeWidth="5" strokeDasharray="9 4" />
      <circle data-clock-face="" cx={MANSION_CLOCK.x} cy={MANSION_CLOCK.y} r={MANSION_CLOCK.r} fill={k.trim} stroke={k.ink} strokeOpacity="0.6" strokeWidth="3" />
      <circle cx={MANSION_CLOCK.x} cy={MANSION_CLOCK.y} r={MANSION_CLOCK.r - 6} fill={k.pane} opacity="0.35" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={`tick-${String(i)}`} d={`M800 ${String(MANSION_CLOCK.y - MANSION_CLOCK.r + 4)} v6`} stroke={k.ink} strokeWidth="2" transform={`rotate(${String(i * 30)} 800 ${String(MANSION_CLOCK.y)})`} />
      ))}
      <path d={`M800 ${String(MANSION_CLOCK.y)} V${String(MANSION_CLOCK.y - 18)} M800 ${String(MANSION_CLOCK.y)} L812 ${String(MANSION_CLOCK.y + 6)}`} stroke={k.ink} strokeWidth="3" strokeLinecap="round" />
      {/* The stone foundation along the whole facade */}
      <rect x="500" y="470" width="600" height="34" fill={`url(#${id.stones})`} />
      <path d="M500 470 H1100" stroke={k.trim} strokeOpacity="0.7" strokeWidth="3" />
      {/* Windows: frames, panes, mullions and sills */}
      {MANSION_WINDOWS.map((w, i) => (
        <g key={`mw-${String(i)}`} data-mansion-window={w.group}>
          <path d={windowPath(w, 5)} fill={k.trim} />
          {pane ? pane(w, i) : <path d={windowPath(w)} fill={k.pane} />}
          <path d={`M${String(w.x + w.w / 2)} ${String(w.y + (w.arch ? w.w * 0.3 : 0))} V${String(w.y + w.h)} M${String(w.x)} ${String(w.y + w.h * 0.58)} H${String(w.x + w.w)}`} stroke={k.timber} strokeWidth="3" />
          <rect x={w.x - 8} y={w.y + w.h + 4} width={w.w + 16} height="6" fill={k.trim} />
        </g>
      ))}
      {/* The carved porch: columns, a rounded pediment and the steps */}
      <path d="M684 210 Q800 150 916 210 Z" fill={k.wall} stroke={k.trim} strokeWidth="6" />
      <path d="M720 200 Q800 168 880 200" fill="none" stroke={k.trim} strokeOpacity="0.7" strokeWidth="3" />
      {[690, 896].map((cx) => (
        <g key={`col-${String(cx)}`}>
          <rect x={cx - 4} y="206" width="18" height="294" fill={k.trim} />
          <rect x={cx - 8} y="204" width="26" height="10" rx="3" fill={k.trim} />
          <rect x={cx - 8} y="490" width="26" height="10" rx="3" fill={k.trim} />
          <path d={`M${String(cx + 1)} 220 V488 M${String(cx + 9)} 220 V488`} stroke={k.wallShade} strokeOpacity="0.5" strokeWidth="1.5" />
        </g>
      ))}
      {door ?? <ClosedDoor k={k} planks={id.planks} />}
      <path d="M676 500 H924 L944 520 H656 Z" fill={`url(#${id.stones})`} stroke={k.stoneShade} strokeWidth="2" />
      <path d="M656 520 H944 L966 542 H634 Z" fill={`url(#${id.stones})`} stroke={k.stoneShade} strokeWidth="2" />
    </g>
  )
}

/** Two closed leaves of carved planks under an arched fanlight (the hub's resting door). */
function ClosedDoor({ k, planks }: { k: ArtInks; planks: string }) {
  const d = MANSION_DOOR
  const r = d.width / 2
  return (
    <g data-mansion-door="closed">
      <path d={`M${String(d.x)} ${String(d.y + d.height)} V${String(d.y + r)} A${String(r)} ${String(r)} 0 0 1 ${String(d.x + d.width)} ${String(d.y + r)} V${String(d.y + d.height)} Z`} fill={`url(#${planks})`} stroke={k.trim} strokeWidth="5" />
      <path d={`M800 ${String(d.y + 20)} V${String(d.y + d.height)}`} stroke={k.ink} strokeOpacity="0.6" strokeWidth="3" />
      <circle cx="786" cy="370" r="5" fill={k.trim} />
      <circle cx="814" cy="370" r="5" fill={k.trim} />
    </g>
  )
}
