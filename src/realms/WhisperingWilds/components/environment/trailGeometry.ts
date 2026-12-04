// The hub's stone trail (design §5.1): one continuous curve from the START
// HERE headstone (660, 690) up to the Whispering Tree's roots. Pure geometry.

type P = readonly [number, number]
type Segment = readonly [P, P, P, P]

export const TRAIL: readonly Segment[] = [
  [[735, 775], [800, 740], [700, 664], [790, 632]],
  [[790, 632], [880, 600], [950, 540], [890, 492]],
  [[890, 492], [840, 452], [790, 432], [800, 398]],
]

/** The SVG path for the whole trail. */
export const TRAIL_D = `M${TRAIL[0][0].join(' ')} ${TRAIL.map((s) => `C${s[1].join(' ')} ${s[2].join(' ')} ${s[3].join(' ')}`).join(' ')}`

function bezier(s: Segment, t: number): { x: number; y: number; angle: number } {
  const u = 1 - t
  const x = u ** 3 * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t ** 3 * s[3][0]
  const y = u ** 3 * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t ** 3 * s[3][1]
  const dx = 3 * u * u * (s[1][0] - s[0][0]) + 6 * u * t * (s[2][0] - s[1][0]) + 3 * t * t * (s[3][0] - s[2][0])
  const dy = 3 * u * u * (s[1][1] - s[0][1]) + 6 * u * t * (s[2][1] - s[1][1]) + 3 * t * t * (s[3][1] - s[2][1])
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI }
}

export interface TrailPoint {
  x: number
  y: number
  /** Direction of travel, in degrees. */
  angle: number
  /** Perspective: near stones (low on screen) are bigger. */
  scale: number
}

/** Evenly spread points along the trail: `perSegment` stones on each segment. */
export function trailPoints(perSegment: readonly number[]): TrailPoint[] {
  return TRAIL.flatMap((seg, i) =>
    Array.from({ length: perSegment[i] }, (_, k) => {
      const p = bezier(seg, (k + 0.5) / perSegment[i])
      return { ...p, scale: 0.55 + ((p.y - 390) / 390) * 0.75 }
    }),
  )
}
