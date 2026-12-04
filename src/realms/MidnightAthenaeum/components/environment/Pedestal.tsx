import { ATH_INK as I } from '../../content/palette'
import { Glow } from '../art/libraryKit'

export interface PedestalProps {
  x: number
  /** Top of the capital (the book floats above it). */
  top: number
  base: number
  w: number
  /** The book's own light, pooling on the capital. */
  colour: string
}

/** An elegant fluted stone pedestal with a wide capital and a stepped base. */
export function Pedestal({ x, top, base, w, colour }: PedestalProps) {
  const shaft = w * 0.56
  return (
    <g data-pedestal={x}>
      <ellipse cx={x} cy={base + 4} rx={w * 0.7} ry={10} fill={I.stoneShadow} opacity="0.7" />
      {/* Stepped base */}
      <path d={`M${String(x - w * 0.62)} ${String(base)} h${String(w * 1.24)} v-12 h${String(-w * 1.24)} Z`} fill={I.stone} />
      <path d={`M${String(x - w * 0.52)} ${String(base - 12)} h${String(w * 1.04)} v-10 h${String(-w * 1.04)} Z`} fill={I.stoneLight} />
      {/* Fluted shaft, lit on its left */}
      <rect x={x - shaft / 2} y={top + 20} width={shaft} height={base - top - 42} fill={I.stone} />
      <rect x={x - shaft / 2} y={top + 20} width={shaft * 0.32} height={base - top - 42} fill={I.stoneLight} opacity="0.55" />
      {[0.25, 0.5, 0.75].map((k) => (
        <path key={`flute-${String(k)}`} d={`M${String(x - shaft / 2 + shaft * k)} ${String(top + 24)} V${String(base - 26)}`} stroke={I.stoneShadow} strokeWidth="2" opacity="0.6" />
      ))}
      {/* Capital: a wide slab with a gold band, washed in the book's light */}
      <path d={`M${String(x - w / 2)} ${String(top)} h${String(w)} l-8 20 h${String(-w + 16)} Z`} fill={I.stoneLight} />
      <path d={`M${String(x - w / 2)} ${String(top)} h${String(w)}`} stroke={I.gold} strokeWidth="3" />
      <ellipse cx={x} cy={top} rx={w / 2} ry={8} fill={I.stoneLight} />
      <Glow x={x} y={top} r={w * 0.75} colour={colour} strength={0.55} />
    </g>
  )
}
