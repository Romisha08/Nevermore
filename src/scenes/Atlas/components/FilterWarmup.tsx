import { useEffect, useState } from 'react'

import { WORLD_CENTER } from '../atlasLayout'

import { LIFTED_LAND_FILTER } from './worldConstants'

/** Long enough for a few frames to be drawn while the art is still fading in. */
const WARMUP_MS = 1500

/**
 * Draws the island-outline filter once, almost invisibly, while the world is
 * loading (Spec 03 F2). A browser prepares a filter the first time it draws
 * it; measured on a normal PC that cost one ~200 ms frame on the child's first
 * hover. Drawing it here moves that cost into the loading time. Removed after
 * 1.5 s; decorative and never a pointer target.
 */
export function FilterWarmup() {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => {
      setOn(false)
    }, WARMUP_MS)
    return () => {
      clearTimeout(t)
    }
  }, [])
  if (!on) return null
  return (
    <div
      aria-hidden="true"
      data-filter-warmup=""
      className="pointer-events-none absolute"
      style={{
        left: WORLD_CENTER.x,
        top: WORLD_CENTER.y,
        width: 24,
        height: 24,
        opacity: 0.02,
        background: 'radial-gradient(#FFCF7A, transparent)',
        filter: LIFTED_LAND_FILTER,
      }}
    />
  )
}
