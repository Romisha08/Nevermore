import type { ReactNode } from 'react'

import { f, seeded } from './artIds'
import type { ArtInks } from './inks'

// Street furniture and greenery for the village (design §5.6): twisted trees, wrought-iron
// railings, benches and lamps, a signpost, flower beds and the ornate fountain. Rounded finials
// and curling scrolls only: nothing spiky or pointing at the viewer.

/** A twisted old tree: a curling trunk, crooked boughs and soft leaf clusters (or bare twigs). */
export function TwistedTree({ x, base, h, k, lean = 1, bare = false, seed = 3 }: { x: number; base: number; h: number; k: ArtInks; lean?: 1 | -1; bare?: boolean; seed?: number }) {
  const r = seeded(seed)
  const top = base - h
  const trunk = `M${f(x - h * 0.06)} ${f(base)} C${f(x - h * 0.02)} ${f(base - h * 0.35)} ${f(x + lean * h * 0.12)} ${f(base - h * 0.5)} ${f(x + lean * h * 0.02)} ${f(top + h * 0.25)} L${f(x + lean * h * 0.06)} ${f(top + h * 0.24)} C${f(x + lean * h * 0.2)} ${f(base - h * 0.5)} ${f(x + h * 0.08)} ${f(base - h * 0.3)} ${f(x + h * 0.07)} ${f(base)} Z`
  const boughs = [
    [0.42, -1, 0.34],
    [0.36, 1, 0.3],
    [0.62, -1, 0.26],
    [0.7, 1, 0.24],
  ] as const
  return (
    <g data-tree="">
      <ellipse cx={x} cy={base + 3} rx={h * 0.24} ry={6} fill={k.ink} opacity="0.35" />
      {boughs.map(([at, side, len], i) => {
        const sx = x + lean * h * 0.05
        const sy = base - h * at
        const ex = sx + side * h * len
        const ey = sy - h * (0.16 + r() * 0.08)
        return (
          <g key={`bough-${String(i)}`}>
            <path d={`M${f(sx)} ${f(sy)} Q${f(sx + side * h * len * 0.5)} ${f(sy + h * 0.02)} ${f(ex)} ${f(ey)}`} stroke={k.timber} strokeWidth={Math.max(3, h * 0.035)} fill="none" strokeLinecap="round" />
            <path d={`M${f(ex)} ${f(ey)} q${f(side * h * 0.06)} ${f(-h * 0.04)} ${f(side * h * 0.05)} ${f(-h * 0.1)}`} stroke={k.timber} strokeWidth="2" fill="none" strokeLinecap="round" />
            {bare ? null : <Leaves cx={ex} cy={ey} s={h * 0.13} k={k} rand={r} />}
          </g>
        )
      })}
      <path d={trunk} fill={k.timber} />
      <path d={`M${f(x - h * 0.02)} ${f(base - 6)} C${f(x)} ${f(base - h * 0.3)} ${f(x + lean * h * 0.08)} ${f(base - h * 0.45)} ${f(x + lean * h * 0.03)} ${f(top + h * 0.3)}`} stroke={k.timberShade} strokeWidth="2" fill="none" opacity="0.7" />
      {bare ? null : <Leaves cx={x + lean * h * 0.04} cy={top + h * 0.2} s={h * 0.2} k={k} rand={r} />}
    </g>
  )
}

function Leaves({ cx, cy, s, k, rand }: { cx: number; cy: number; s: number; k: ArtInks; rand: () => number }) {
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2
        return <ellipse key={`lv-${String(i)}`} cx={cx + Math.cos(a) * s * 0.7} cy={cy + Math.sin(a) * s * 0.45} rx={s * (0.55 + rand() * 0.2)} ry={s * 0.42} fill={i % 3 === 0 ? k.ivyLight : k.ivy} />
      })}
      <ellipse cx={cx} cy={cy - s * 0.1} rx={s * 0.6} ry={s * 0.45} fill={k.ivyLight} opacity="0.8" />
    </g>
  )
}

/** A wrought-iron railing: posts with ball finials, bars and curling scrolls; `gap` leaves a gateway. */
export function IronRailing({ x0, x1, base, h, k, gap }: { x0: number; x1: number; base: number; h: number; k: ArtInks; gap?: readonly [number, number] }) {
  const n = Math.max(3, Math.round((x1 - x0) / 14))
  const bars = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n).filter((bx) => !gap || bx < gap[0] || bx > gap[1])
  return (
    <g data-railing="" stroke={k.iron} fill="none" strokeLinecap="round">
      <path d={`M${f(x0)} ${f(base - h)} H${f(x1)} M${f(x0)} ${f(base - h * 0.2)} H${f(x1)}`} strokeWidth="3" />
      {bars.map((bx, i) => (
        <g key={`bar-${String(i)}`}>
          <path d={`M${f(bx)} ${f(base)} V${f(base - h - 6)}`} strokeWidth={i % 4 === 0 ? 4 : 2} />
          {i % 4 === 0 ? <circle cx={bx} cy={base - h - 9} r="4" fill={k.iron} /> : null}
          {i % 2 === 1 ? <path d={`M${f(bx)} ${f(base - h * 0.55)} q6 -6 0 -12 q-6 6 0 12`} strokeWidth="1.6" /> : null}
        </g>
      ))}
    </g>
  )
}

/** A park bench with an iron frame and curled arms. */
export function IronBench({ x, base, w, k, children }: { x: number; base: number; w: number; k: ArtInks; children?: ReactNode }) {
  return (
    <g data-bench="">
      <ellipse cx={x + w / 2} cy={base + 2} rx={w * 0.55} ry="5" fill={k.ink} opacity="0.35" />
      <path d={`M${f(x + 6)} ${f(base)} q-4 -10 2 -22 M${f(x + w - 6)} ${f(base)} q4 -10 -2 -22`} stroke={k.iron} strokeWidth="4" fill="none" />
      {[0, 1, 2].map((i) => (
        <rect key={`slat-${String(i)}`} x={x} y={base - 26 - i * 9} width={w} height="6" rx="2" fill={k.timber} />
      ))}
      <rect x={x} y={base - 22} width={w} height="5" rx="2" fill={k.timber} />
      <path d={`M${f(x - 4)} ${f(base - 22)} q-6 -10 2 -16 q8 -2 6 8 M${f(x + w + 4)} ${f(base - 22)} q6 -10 -2 -16 q-8 -2 -6 8`} stroke={k.iron} strokeWidth="3" fill="none" />
      {children}
    </g>
  )
}

/** A crooked signpost with two pointing boards. */
export function Signpost({ x, base, k }: { x: number; base: number; k: ArtInks }) {
  return (
    <g data-signpost="">
      <path d={`M${f(x)} ${f(base)} L${f(x + 3)} ${f(base - 110)}`} stroke={k.timber} strokeWidth="7" strokeLinecap="round" />
      <path d={`M${f(x - 4)} ${f(base - 104)} h44 l10 8 l-10 8 h-44 Z`} fill={k.timber} stroke={k.trim} strokeWidth="2" />
      <path d={`M${f(x + 8)} ${f(base - 76)} h-44 l-10 8 l10 8 h44 Z`} fill={k.timberShade} stroke={k.trim} strokeWidth="2" />
      <circle cx={x + 3} cy={base - 116} r="5" fill={k.iron} />
    </g>
  )
}

/** A Victorian street lamp: a fluted post, a scrolled bracket and a glass lantern head. */
export function GasLamp({ x, base, h, k, lit = true }: { x: number; base: number; h: number; k: ArtInks; lit?: boolean }) {
  const top = base - h
  return (
    <g data-gas-lamp="" data-lit={String(lit)}>
      {lit ? <circle cx={x} cy={top + 18} r={h * 0.16} fill={k.litGlow} opacity="0.28" /> : null}
      <path d={`M${f(x - 10)} ${f(base)} h20 l-4 -18 h-12 Z`} fill={k.iron} />
      <path d={`M${f(x - 4)} ${f(base - 18)} V${f(top + 40)} H${f(x + 4)} V${f(base - 18)} Z`} fill={k.iron} />
      <path d={`M${f(x)} ${f(top + 60)} q-18 -6 -14 -22 M${f(x)} ${f(top + 60)} q18 -6 14 -22`} stroke={k.iron} strokeWidth="2.5" fill="none" />
      <path d={`M${f(x - 12)} ${f(top + 40)} h24 l-4 -30 h-16 Z`} fill={lit ? k.lit : k.pane} stroke={k.iron} strokeWidth="3" />
      <path d={`M${f(x)} ${f(top + 40)} V${f(top + 10)}`} stroke={k.iron} strokeWidth="2" />
      <path d={`M${f(x - 16)} ${f(top + 12)} h32 l-16 -14 Z`} fill={k.iron} />
      <circle cx={x} cy={top - 5} r="4" fill={k.iron} />
    </g>
  )
}

/** A flower bed edged with stones. */
export function FlowerBed({ cx, cy, rx, k, blooms }: { cx: number; cy: number; rx: number; k: ArtInks; blooms: readonly string[] }) {
  const n = Math.round(rx / 9)
  return (
    <g data-flower-bed="">
      <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.24} fill={k.timberShade} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.24} fill="none" stroke={k.stone} strokeWidth="5" strokeDasharray="8 3" />
      {Array.from({ length: n }, (_, i) => {
        const bx = cx - rx * 0.8 + (rx * 1.6 * i) / Math.max(n - 1, 1)
        const by = cy - 4 - (i % 3) * 4
        return (
          <g key={`fl-${String(i)}`}>
            <path d={`M${f(bx)} ${f(cy)} V${f(by)}`} stroke={k.ivy} strokeWidth="2" />
            <ellipse cx={bx - 4} cy={by + 4} rx="4" ry="2" fill={k.ivyLight} />
            <circle cx={bx} cy={by} r="4.5" fill={blooms[i % blooms.length]} />
          </g>
        )
      })}
    </g>
  )
}
