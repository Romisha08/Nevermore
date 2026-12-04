import { seededRandom } from '@core/realm/performance'

import { ATH_INK as I } from '../../content/palette'

// ═══════════════════════════════════════════════════════════════════════════
// A small illustrated library kit for the Midnight Athenaeum (placeholder
// art, design §2.5). Pure SVG groups in artboard units: layered fills, gold
// rim light and soft glows, never filters. Decorative throughout. Seeds keep
// every shelf the same on every render and in every test.
// ═══════════════════════════════════════════════════════════════════════════

/** A soft round glow: concentric circles fading out. */
export function Glow({ x, y, r, colour, strength = 0.5 }: { x: number; y: number; r: number; colour: string; strength?: number }) {
  return (
    <g>
      {[1, 0.7, 0.45, 0.25].map((k) => (
        <circle key={k} cx={x} cy={y} r={r * k} fill={colour} opacity={(strength * (1.15 - k)) / 2.2} />
      ))}
    </g>
  )
}

const SPINES = [I.burgundy, I.plum, I.ember, I.smoky, I.wood, I.velvet, I.teal, I.moss]

export interface BookcaseProps {
  x: number
  y: number
  w: number
  h: number
  rows: number
  seed: number
  /** 0–1: how many book places are empty (the dormant library has gaps). */
  gaps?: number
  /** Rows (0 = top) whose books glow gold: a restored shelf. */
  glowRows?: readonly number[]
  /** Darker and flatter for the far shelves. */
  far?: boolean
}

/** A tall bookcase: dark wood frame, shelves and rows of spines with gold bands. */
export function Bookcase({ x, y, w, h, rows, seed, gaps = 0, glowRows = [], far = false }: BookcaseProps) {
  const random = seededRandom(seed)
  const rowH = h / rows
  const frame = far ? I.woodDark : I.wood
  return (
    <g>
      <rect x={x - 8} y={y - 10} width={w + 16} height={h + 18} fill={frame} />
      <rect x={x} y={y} width={w} height={h} fill={I.night} opacity={far ? 0.85 : 0.7} />
      {Array.from({ length: rows }, (_, r) => {
        const top = y + r * rowH
        const books: { bx: number; bw: number; bh: number; c: string; empty: boolean }[] = []
        let bx = x + 4
        while (bx < x + w - 10) {
          const bw = 9 + random() * 12
          books.push({ bx, bw, bh: rowH * (0.62 + random() * 0.3), c: SPINES[Math.floor(random() * SPINES.length)], empty: random() < gaps })
          bx += bw + 1.5
        }
        const glow = glowRows.includes(r)
        return (
          <g key={`row-${String(r)}`} data-shelf-row={r} data-row-glow={String(glow)}>
            {glow ? <rect x={x} y={top} width={w} height={rowH} fill={I.glow} opacity="0.16" /> : null}
            {books.map((b, i) =>
              b.empty && !glow ? null : (
                <g key={`b-${String(i)}`}>
                  <rect x={b.bx} y={top + rowH - 6 - b.bh} width={b.bw} height={b.bh} fill={glow ? I.honey : b.c} opacity={far ? 0.75 : 1} />
                  <rect x={b.bx} y={top + rowH - 6 - b.bh * 0.8} width={b.bw} height="2" fill={I.gold} opacity={glow ? 0.95 : 0.55} />
                </g>
              ),
            )}
            <rect x={x - 4} y={top + rowH - 6} width={w + 8} height="7" fill={frame} />
            <rect x={x - 4} y={top + rowH - 6} width={w + 8} height="1.5" fill={I.gold} opacity={far ? 0.25 : 0.5} />
          </g>
        )
      })}
      <path d={`M${String(x - 8)} ${String(y - 10)} V${String(y + h + 8)}`} stroke={I.gold} strokeOpacity={far ? 0.2 : 0.45} strokeWidth="2" />
    </g>
  )
}

/** A rolling ladder leaning on a bookcase. */
export function Ladder({ x, top, bottom, lean = 18, colour = I.woodLight }: { x: number; top: number; bottom: number; lean?: number; colour?: string }) {
  const rungs = Math.floor((bottom - top) / 34)
  return (
    <g stroke={colour} strokeWidth="5" strokeLinecap="round">
      <path d={`M${String(x)} ${String(top)} L${String(x + lean)} ${String(bottom)} M${String(x + 34)} ${String(top)} L${String(x + 34 + lean)} ${String(bottom)}`} />
      {Array.from({ length: rungs }, (_, i) => {
        const t = (i + 0.5) / rungs
        const y = top + (bottom - top) * t
        return <path key={`rung-${String(i)}`} d={`M${String(x + lean * t)} ${String(y)} h34`} strokeWidth="3.5" />
      })}
    </g>
  )
}

/** A candle with a breathing flame and warm glow. */
export function Candle({ x, y, s = 1, lit = true, animate }: { x: number; y: number; s?: number; lit?: boolean; animate: boolean }) {
  return (
    <g>
      {lit ? <Glow x={x} y={y - 20 * s} r={46 * s} colour={I.glow} strength={0.6} /> : null}
      <rect x={x - 5 * s} y={y - 16 * s} width={10 * s} height={18 * s} rx={2 * s} fill={I.paper} />
      <ellipse cx={x} cy={y + 2 * s} rx={9 * s} ry={3 * s} fill={I.gold} />
      {lit ? (
        <path
          className={animate ? 'animate-realm-flame' : undefined}
          style={{ transformOrigin: `${String(x)}px ${String(y - 16 * s)}px`, transformBox: 'view-box' }}
          d={`M${String(x)} ${String(y - 32 * s)} C${String(x - 6 * s)} ${String(y - 22 * s)} ${String(x - 4 * s)} ${String(y - 16 * s)} ${String(x)} ${String(y - 16 * s)} C${String(x + 4 * s)} ${String(y - 16 * s)} ${String(x + 6 * s)} ${String(y - 22 * s)} ${String(x)} ${String(y - 32 * s)} Z`}
          fill={I.amberLight}
        />
      ) : null}
    </g>
  )
}

/** Seeded sparkles for skies and dust. */
export function Sparkles({ seed, count, area, colour, size = 1.6 }: { seed: number; count: number; area: { x: number; y: number; w: number; h: number }; colour: string; size?: number }) {
  const random = seededRandom(seed)
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <circle key={`sp-${String(i)}`} cx={area.x + random() * area.w} cy={area.y + random() * area.h} r={size * (0.5 + random())} fill={colour} opacity={0.3 + random() * 0.6} />
      ))}
    </g>
  )
}
