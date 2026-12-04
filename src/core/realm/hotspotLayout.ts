// ═══════════════════════════════════════════════════════════════════════════
// Hotspot layout checks for a realm hub (Spec 04 task 1.12; REQ-R02-03,
// design §4.2). Pure, in 1600×900 artboard units, so each realm's layout test
// is one call. Returns every problem found, so a failing test names them all.
// ═══════════════════════════════════════════════════════════════════════════

/** 44 CSS px on the smallest supported stage (REQ-R02-03). */
export const MIN_HIT_DIAMETER = 124

/** Activity hotspots and the character stay fully inside this column (REQ-R02-03). */
export const CENTRAL_COLUMN = { left: 592, right: 1008, top: 250, bottom: 760 } as const

export interface HotspotCircle {
  id: string
  x: number
  y: number
  /** Defaults to the minimum. */
  diameter?: number
}

/** An opaque area of the L6 foreground, in artboard units. */
export interface ArtRect {
  id: string
  x: number
  y: number
  width: number
  height: number
}

function circleHitsRect(cx: number, cy: number, r: number, rect: ArtRect): boolean {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.width))
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.height))
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r
}

export function hotspotLayoutProblems(hotspots: readonly HotspotCircle[], foreground: readonly ArtRect[] = []): string[] {
  const problems: string[] = []
  const c = CENTRAL_COLUMN
  const circles = hotspots.map((h) => ({ ...h, r: (h.diameter ?? MIN_HIT_DIAMETER) / 2 }))
  for (const h of circles) {
    if (h.r * 2 < MIN_HIT_DIAMETER) problems.push(`${h.id}: diameter ${String(h.r * 2)} is under ${String(MIN_HIT_DIAMETER)}`)
    if (h.x - h.r < c.left || h.x + h.r > c.right || h.y - h.r < c.top || h.y + h.r > c.bottom)
      problems.push(`${h.id}: circle leaves the central column (x ${String(c.left)}–${String(c.right)}, y ${String(c.top)}–${String(c.bottom)})`)
    for (const rect of foreground) if (circleHitsRect(h.x, h.y, h.r, rect)) problems.push(`${h.id}: covered by foreground ${rect.id}`)
  }
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const a = circles[i]
      const b = circles[j]
      if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r) problems.push(`${a.id} and ${b.id} overlap`)
    }
  }
  return problems
}
