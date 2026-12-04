import { useEffect } from 'react'
import type { RefObject } from 'react'

import type { StagePoint } from '../types'

/** Direction from `from` to `to`, each component in -1..1 (pure, for tests). */
export function lookDirection(from: StagePoint, to: StagePoint | null): { x: number; y: number } {
  if (!to) return { x: 0, y: 0 }
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy)
  if (len < 1) return { x: 0, y: 0 }
  return { x: dx / len, y: dy / len }
}

/**
 * Character eyes follow a target (design §3.7, §7). Writes --look-x and
 * --look-y on the character element; no React re-render.
 */
export function useLookAt(ref: RefObject<HTMLElement | SVGElement | null>, from: StagePoint, to: StagePoint | null): void {
  const toX = to?.x
  const toY = to?.y
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const d = lookDirection(from, toX === undefined || toY === undefined ? null : { x: toX, y: toY })
    el.style.setProperty('--look-x', d.x.toFixed(3))
    el.style.setProperty('--look-y', d.y.toFixed(3))
  }, [ref, from, toX, toY])
}
