import { seededRandom } from '@core/realm/performance'

import { ATH_INK as I } from '../../content/palette'
import { Glow } from './libraryKit'
import { ringBand, ringPath, ringY } from './ring'

// The circular library's shelving pieces (visual direction update): curved
// bays, carved pillars and shelf candles, all following the room's rings
// (ring.ts). Pure SVG in artboard units; decorative throughout.

const SPINES = [I.burgundy, I.plum, I.ember, I.wood, I.teal, I.velvet, I.woodLight, I.stone]

export interface CurvedShelvesProps {
  x1: number
  x2: number
  /** Ring heights (centre) of the top and bottom of the bay. */
  top: number
  bottom: number
  rows: number
  seed: number
  /** 0–1 share of empty book places (the dormant library has gaps). */
  gaps?: number
  /** Rows (0 = top) whose books glow gold: a restored shelf. */
  glowRows?: readonly number[]
  /** Darker and dimmer, for the far ring. */
  far?: boolean
}

/** A bay of curved shelving between two carved pillars. */
export function CurvedShelves({ x1, x2, top, bottom, rows, seed, gaps = 0, glowRows = [], far = false }: CurvedShelvesProps) {
  const random = seededRandom(seed)
  const rowH = (bottom - top) / rows
  const back = ringBand(x1, x2, top, bottom)
  return (
    <g>
      <path d={back} fill={I.stoneShadow} opacity={far ? 0.95 : 0.85} />
      {Array.from({ length: rows }, (_, r) => {
        const shelf = top + (r + 1) * rowH
        const glow = glowRows.includes(r)
        const books: { x: number; w: number; h: number; c: string }[] = []
        let x = x1 + 3
        while (x < x2 - 8) {
          const w = 7 + random() * 10
          const empty = random() < gaps
          if (!empty || glow) books.push({ x, w, h: rowH * (0.55 + random() * 0.32), c: SPINES[Math.floor(random() * SPINES.length)] })
          x += w + 1.2
        }
        return (
          <g key={`row-${String(r)}`} data-shelf-row={r} data-row-glow={String(glow)}>
            {books.map((b, i) => {
              const base = ringY(b.x + b.w / 2, shelf)
              return (
                <g key={`b-${String(i)}`}>
                  <rect x={b.x} y={base - b.h} width={b.w} height={b.h} fill={glow ? I.honey : b.c} opacity={far ? 0.7 : 1} />
                  <rect x={b.x} y={base - b.h * 0.78} width={b.w} height="1.6" fill={I.gold} opacity={glow ? 1 : 0.5} />
                </g>
              )
            })}
            {glow ? <path d={ringPath(x1, x2, shelf - rowH * 0.45)} stroke={I.glow} strokeWidth={rowH * 0.7} opacity="0.14" fill="none" /> : null}
            <path d={ringPath(x1, x2, shelf)} stroke={I.wood} strokeWidth="6" fill="none" />
            <path d={ringPath(x1, x2, shelf - 3)} stroke={I.gold} strokeWidth="1.2" opacity={far ? 0.25 : 0.55} fill="none" />
          </g>
        )
      })}
    </g>
  )
}

/** A carved wooden pillar between bays, with a gold-edged capital. */
export function Pillar({ x, top, bottom, w = 26, far = false }: { x: number; top: number; bottom: number; w?: number; far?: boolean }) {
  const yTop = ringY(x, top)
  const yBottom = ringY(x, bottom)
  return (
    <g>
      <rect x={x - w / 2} y={yTop} width={w} height={yBottom - yTop} fill={far ? I.woodDark : I.wood} />
      <rect x={x - w / 2 + 4} y={yTop} width="3" height={yBottom - yTop} fill={I.woodLight} opacity="0.5" />
      <path d={`M${String(x - w / 2 - 6)} ${String(yTop)} h${String(w + 12)} l-6 14 h${String(-w)} Z`} fill={I.gold} opacity={far ? 0.35 : 0.7} />
      <path d={`M${String(x - w / 2 - 4)} ${String(yBottom)} h${String(w + 8)} v-10 h${String(-w - 8)} Z`} fill={I.woodLight} opacity="0.6" />
    </g>
  )
}

/** A small candle drawn on a shelf: warm glow, still flame (the hub animates only a few). */
export function ShelfCandle({ x, y, s = 1, flicker = false }: { x: number; y: number; s?: number; flicker?: boolean }) {
  return (
    <g>
      <Glow x={x} y={y - 18 * s} r={38 * s} colour={I.glow} strength={0.7} />
      <rect x={x - 4 * s} y={y - 14 * s} width={8 * s} height={14 * s} rx={1.5 * s} fill={I.ivory} />
      <path
        className={flicker ? 'animate-flicker' : undefined}
        d={`M${String(x)} ${String(y - 27 * s)} C${String(x - 5 * s)} ${String(y - 19 * s)} ${String(x - 3 * s)} ${String(y - 14 * s)} ${String(x)} ${String(y - 14 * s)} C${String(x + 3 * s)} ${String(y - 14 * s)} ${String(x + 5 * s)} ${String(y - 19 * s)} ${String(x)} ${String(y - 27 * s)} Z`}
        fill={I.amberLight}
      />
    </g>
  )
}
