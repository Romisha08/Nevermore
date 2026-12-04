import { seeded } from './artIds'

export interface Cobble {
  x: number
  y: number
  rx: number
  ry: number
  /** 0, 1 or 2: which of three stone shades. */
  shade: 0 | 1 | 2
}

/**
 * Cobbles laid in perspective on a street that runs toward the viewer: rows grow larger and
 * further apart nearer the bottom, and each stone is nudged a little so the street looks laid by
 * hand. Pure and seeded, so it is the same on every render and in tests.
 */
export function streetCobbles(opts: {
  top: number
  bottom: number
  topLeft: number
  topRight: number
  bottomLeft: number
  bottomRight: number
  rows: number
  seed: number
}): Cobble[] {
  const r = seeded(opts.seed)
  const out: Cobble[] = []
  let y = opts.top
  for (let row = 0; row < opts.rows && y < opts.bottom + 20; row++) {
    const t = (y - opts.top) / (opts.bottom - opts.top)
    const left = opts.topLeft + (opts.bottomLeft - opts.topLeft) * t
    const right = opts.topRight + (opts.bottomRight - opts.topRight) * t
    const size = 7 + t * 22
    const count = Math.max(6, Math.round((right - left) / (size * 2.15)))
    const step = (right - left) / count
    for (let i = 0; i < count; i++) {
      out.push({
        x: left + step * (i + 0.5) + (row % 2 ? step * 0.5 : 0) - (row % 2 && i === count - 1 ? step : 0) + (r() - 0.5) * size * 0.3,
        y: y + (r() - 0.5) * size * 0.15,
        rx: step * (0.42 + r() * 0.06),
        ry: size * (0.42 + r() * 0.08),
        shade: Math.floor(r() * 3) as 0 | 1 | 2,
      })
    }
    y += size * 0.95
  }
  return out
}
