import { THORNVEIL_INK as I } from '../../content/palette'
import { curvePath, GATE_H, GATE_W, LEFT_VINES, leavesOf, mirror, thornsOf } from './vines'

// The wrought-iron gate, drawn on a 1200×1000 artboard. Every part is decorative and aria-hidden;
// the entrance's live region describes what happens.

/** The gate's opening: pillars at both sides and a pointed gothic arch. */
export const OPENING_PATH = 'M150 1000 L150 330 C150 190 420 90 600 70 C780 90 1050 190 1050 330 L1050 1000 Z'
/** One left panel in its own box (450×930, placed at x 150, y 70). The right panel is its mirror. */
const PANEL_PATH = 'M0 930 L0 260 C0 120 270 20 450 0 L450 930 Z'
/** The black void around the gate, with the opening cut out, so nothing behind shows around it. */
const SURROUND = `M-4000 -4000 H5200 V5000 H-4000 Z ${OPENING_PATH}`

const ironStroke = { stroke: I.ironEdge, strokeWidth: 3, strokeLinejoin: 'round' as const }

function Pillar({ cx }: { cx: number }) {
  return (
    <g>
      <rect x={cx - 55} y={300} width={110} height={700} fill={I.iron} {...ironStroke} />
      <rect x={cx - 38} y={360} width={76} height={580} fill="none" stroke={I.ironEdge} strokeWidth={2} opacity={0.6} />
      <rect x={cx - 67} y={276} width={134} height={30} rx={4} fill={I.iron} {...ironStroke} />
      <rect x={cx - 67} y={968} width={134} height={32} fill={I.iron} {...ironStroke} />
      <circle cx={cx} cy={250} r={24} fill={I.iron} {...ironStroke} />
      <path d={`M${String(cx)} 150 C${String(cx + 12)} 196 ${String(cx + 16)} 222 ${String(cx)} 230 C${String(cx - 16)} 222 ${String(cx - 12)} 196 ${String(cx)} 150 Z`} fill={I.gold} opacity={0.85} />
    </g>
  )
}

/** The black surround, the pillars, the arch band and the crest. */
export function GateFrame() {
  return (
    <svg viewBox={`0 0 ${String(GATE_W)} ${String(GATE_H)}`} aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
      <path d={SURROUND} fill={I.void} fillRule="evenodd" />
      <path d="M150 330 C150 190 420 90 600 70 C780 90 1050 190 1050 330" fill="none" stroke={I.iron} strokeWidth={30} />
      <path d="M150 330 C150 190 420 90 600 70 C780 90 1050 190 1050 330" fill="none" stroke={I.ironEdge} strokeWidth={3} transform="translate(0 -14)" />
      <path d="M168 334 C170 210 430 116 600 98 C770 116 1030 210 1032 334" fill="none" stroke={I.gold} strokeWidth={2} opacity={0.7} />
      <Pillar cx={95} />
      <Pillar cx={1105} />
      <g transform="translate(600 58)">
        <circle r={34} fill={I.iron} {...ironStroke} />
        <circle r={20} fill="none" stroke={I.gold} strokeWidth={3} />
        <path d="M0 -22 C8 -10 8 0 0 8 C-8 0 -8 -10 0 -22 Z" fill={I.gold} />
      </g>
    </svg>
  )
}

const BARS = Array.from({ length: 10 }, (_, k) => 24 + k * 44)

/** One gate panel: stiles, bars, rails, scrolls and half of the central medallion. */
export function GatePanel({ clipId }: { clipId: string }) {
  return (
    <svg viewBox="0 0 450 930" aria-hidden="true" className="h-full w-full overflow-visible">
      <defs>
        <clipPath id={clipId}>
          <path d={PANEL_PATH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {BARS.map((x) => (
          <rect key={`bar-${String(x)}`} x={x} y={0} width={9} height={930} fill={I.iron} stroke={I.ironEdge} strokeWidth={1.5} />
        ))}
        {[330, 640, 880].map((y) => (
          <rect key={`rail-${String(y)}`} x={0} y={y} width={450} height={16} fill={I.iron} stroke={I.ironEdge} strokeWidth={2} />
        ))}
        {BARS.slice(0, -1).map((x) => (
          <path key={`scroll-${String(x)}`} d={`M${String(x + 9)} 760 c0 -34 35 -34 35 0 c0 22 -22 22 -22 6`} fill="none" stroke={I.ironEdge} strokeWidth={4} strokeLinecap="round" />
        ))}
      </g>
      <path d={PANEL_PATH} fill="none" stroke={I.iron} strokeWidth={20} />
      <path d={PANEL_PATH} fill="none" stroke={I.ironEdge} strokeWidth={2.5} />
      {/* Half of the medallion the flower rests on (global 600, 560). */}
      <path d="M450 330 A160 160 0 0 0 450 650" fill="none" stroke={I.iron} strokeWidth={22} />
      <path d="M450 330 A160 160 0 0 0 450 650" fill="none" stroke={I.gold} strokeWidth={3} opacity={0.8} />
      <path d="M450 375 A115 115 0 0 0 450 605" fill="none" stroke={I.ironEdge} strokeWidth={3} />
    </svg>
  )
}

/** Leaf pointing along +x, about 34 units long. */
const LEAF = 'M0 0 C9 -12 25 -12 34 0 C25 12 9 12 0 0 Z'
const THORN = 'M-3.5 0 L0 -13 L3.5 0 Z'
const LEAF_FILLS = [I.emerald, I.forest, I.moss] as const

/** One side's thorn vines and ivy, drawn over the panels and the pillar. */
export function GateVines({ side }: { side: 'left' | 'right' }) {
  const curves = side === 'left' ? LEFT_VINES : LEFT_VINES.map(mirror)
  return (
    <svg viewBox={`0 0 ${String(GATE_W)} ${String(GATE_H)}`} aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
      {curves.map((c, i) => (
        <g key={`vine-${String(i)}`}>
          <path d={curvePath(c)} fill="none" stroke={I.forestDeep} strokeWidth={11} strokeLinecap="round" />
          <path d={curvePath(c)} fill="none" stroke={I.forest} strokeWidth={4} strokeLinecap="round" />
          {thornsOf(c, 9).map((p, k) => (
            <path key={`thorn-${String(k)}`} d={THORN} fill={I.tealDeep} stroke={I.moss} strokeWidth={0.8} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)}) scale(${p.size.toFixed(2)})`} />
          ))}
          {leavesOf(c, 11).map((p, k) => (
            <g key={`leaf-${String(k)}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)}) scale(${p.size.toFixed(2)})`}>
              <path d={LEAF} fill={LEAF_FILLS[(i + k) % LEAF_FILLS.length]} stroke={I.tealDeep} strokeWidth={1} />
              <path d="M2 0 L30 0" stroke={I.mossLight} strokeWidth={0.9} opacity={0.55} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}
