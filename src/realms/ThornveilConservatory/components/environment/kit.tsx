import { THORNVEIL_INK as I } from '../../content/palette'
import { leafPath } from './kitStyle'

// Small drawing parts shared by the garden's layers, all on the 1600×900 artboard. Decorative and
// aria-hidden through their StageLayer. Loops use only transform and opacity, and are added only
// when motion is allowed, so Still scene renders no `animate-` class at all.

/** A radial gradient from `colour` to transparent, for glows. */
export function GlowDef({ id, colour, strength = 1 }: { id: string; colour: string; strength?: number }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={colour} stopOpacity={strength} />
      <stop offset="0.5" stopColor={colour} stopOpacity={strength * 0.35} />
      <stop offset="1" stopColor={colour} stopOpacity="0" />
    </radialGradient>
  )
}

/** A soft round glow using a gradient defined with GlowDef. */
export function Glow({ x, y, r, id, opacity = 1, ry }: { x: number; y: number; r: number; id: string; opacity?: number; ry?: number }) {
  return <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} opacity={opacity} />
}

export function Leaf({ x, y, angle, size, fill = I.emerald, vein = true }: { x: number; y: number; angle: number; size: number; fill?: string; vein?: boolean }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)}) rotate(${String(angle)})`}>
      <path d={leafPath(size)} fill={fill} stroke={I.tealDeep} strokeWidth="1" />
      {vein ? <path d={`M2 0 L${String(size * 0.9)} 0`} stroke={I.mossLight} strokeWidth="0.8" opacity="0.45" /> : null}
    </g>
  )
}

/** A flower head of `petals` pointed petals around a bright heart. */
export function Bloom({ x, y, r, petals = 6, fill, heart = I.glow, turn = 0 }: { x: number; y: number; r: number; petals?: number; fill: string; heart?: string; turn?: number }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)}) rotate(${String(turn)})`}>
      {Array.from({ length: petals }, (_, k) => (
        <path key={`p-${String(k)}`} d={`M0 0 C${String(r * 0.35)} ${String(-r * 0.3)} ${String(r * 0.35)} ${String(-r * 0.85)} 0 ${String(-r)} C${String(-r * 0.35)} ${String(-r * 0.85)} ${String(-r * 0.35)} ${String(-r * 0.3)} 0 0 Z`} fill={fill} stroke={I.tealDeep} strokeWidth="0.8" transform={`rotate(${String((360 / petals) * k)})`} />
      ))}
      <circle r={r * 0.22} fill={heart} />
    </g>
  )
}

/** A drooping bell flower hanging from a curved stalk. */
export function Bell({ x, y, size, fill = I.lavender }: { x: number; y: number; size: number; fill?: string }) {
  const s = size
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      <path d={`M0 0 C${String(s * 0.3)} ${String(-s * 0.2)} ${String(s * 0.5)} ${String(s * 0.1)} ${String(s * 0.5)} ${String(s * 0.4)}`} fill="none" stroke={I.forest} strokeWidth={String(s * 0.06)} />
      <path d={`M${String(s * 0.2)} ${String(s * 0.4)} C${String(s * 0.22)} ${String(s * 0.8)} ${String(s * 0.78)} ${String(s * 0.8)} ${String(s * 0.8)} ${String(s * 0.4)} Q${String(s * 0.5)} ${String(s * 0.26)} ${String(s * 0.2)} ${String(s * 0.4)} Z`} fill={fill} stroke={I.tealDeep} strokeWidth="1" />
      <circle cx={s * 0.5} cy={s * 0.78} r={s * 0.05} fill={I.glow} />
    </g>
  )
}

/** A mushroom with a domed cap and softly glowing gills. */
export function Mushroom({ x, y, size, cap = I.rose, gills = I.turquoise }: { x: number; y: number; size: number; cap?: string; gills?: string }) {
  const s = size
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      <path d={`M${String(-s * 0.12)} 0 C${String(-s * 0.1)} ${String(-s * 0.4)} ${String(-s * 0.08)} ${String(-s * 0.6)} ${String(-s * 0.06)} ${String(-s * 0.7)} H${String(s * 0.06)} C${String(s * 0.08)} ${String(-s * 0.6)} ${String(s * 0.1)} ${String(-s * 0.4)} ${String(s * 0.12)} 0 Z`} fill={I.stoneLight} />
      <ellipse cx="0" cy={-s * 0.7} rx={s * 0.48} ry={s * 0.08} fill={gills} opacity="0.75" />
      <path d={`M${String(-s * 0.5)} ${String(-s * 0.7)} C${String(-s * 0.48)} ${String(-s * 1.1)} ${String(s * 0.48)} ${String(-s * 1.1)} ${String(s * 0.5)} ${String(-s * 0.7)} Z`} fill={cap} stroke={I.tealDeep} strokeWidth="1.2" />
      <circle cx={-s * 0.18} cy={-s * 0.88} r={s * 0.05} fill={I.moon} opacity="0.6" />
      <circle cx={s * 0.16} cy={-s * 0.82} r={s * 0.035} fill={I.moon} opacity="0.5" />
    </g>
  )
}

/** A fern: arched fronds of small leaflets from one base. */
export function Fern({ x, y, size, fronds = 5, fill = I.moss, spread = 120 }: { x: number; y: number; size: number; fronds?: number; fill?: string; spread?: number }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      {Array.from({ length: fronds }, (_, k) => {
        const a = -90 - spread / 2 + (spread / Math.max(1, fronds - 1)) * k
        return (
          <g key={`f-${String(k)}`} transform={`rotate(${String(a + 90)})`}>
            <path d={`M0 0 Q${String(size * 0.15)} ${String(-size * 0.6)} 0 ${String(-size)}`} fill="none" stroke={fill} strokeWidth="2" />
            {Array.from({ length: 6 }, (_, j) => {
              const t = (j + 1) / 7
              const ly = -size * t
              const lx = size * 0.15 * Math.sin(Math.PI * t) * 0.8
              const len = size * 0.22 * (1 - t * 0.6)
              return (
                <g key={`l-${String(j)}`}>
                  <path d={leafPath(len)} fill={fill} transform={`translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(-30)`} />
                  <path d={leafPath(len)} fill={fill} transform={`translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(210)`} />
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

/** Ivy along a list of points: a thin stem with small heart-shaped leaves. */
export function Ivy({ points, fill = I.forest }: { points: readonly (readonly [number, number])[]; fill?: string }) {
  const d = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${String(x)} ${String(y)}`).join(' ')
  return (
    <g>
      <path d={d} fill="none" stroke={I.forestDeep} strokeWidth="2.5" strokeLinejoin="round" />
      {points.slice(1).map(([x, y], i) => (
        <path key={`iv-${String(i)}`} d="M0 0 C-7 -6 -7 -13 0 -9 C7 -13 7 -6 0 0 Z" fill={i % 3 === 0 ? I.emerald : fill} transform={`translate(${String(x)} ${String(y)}) rotate(${String(i % 2 === 0 ? -40 : 40)}) scale(1.3)`} />
      ))}
    </g>
  )
}

/** Reeds and a cattail, rising from `x, y`. */
export function Reeds({ x, y, h, count = 5 }: { x: number; y: number; h: number; count?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, k) => {
        const dx = (k - (count - 1) / 2) * 7
        const lean = (k - (count - 1) / 2) * 4
        const top = h * (0.7 + ((k * 37) % 30) / 100)
        return (
          <g key={`r-${String(k)}`}>
            <path d={`M${String(x + dx)} ${String(y)} Q${String(x + dx + lean * 0.4)} ${String(y - top * 0.5)} ${String(x + dx + lean)} ${String(y - top)}`} fill="none" stroke={k % 2 ? I.moss : I.forest} strokeWidth="3" strokeLinecap="round" />
            {k % 2 === 0 ? <rect x={x + dx + lean - 3} y={y - top - 4} width="6" height="16" rx="3" fill={I.barkLight} /> : null}
          </g>
        )
      })}
    </g>
  )
}
