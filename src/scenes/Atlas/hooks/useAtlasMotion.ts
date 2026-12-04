import { useSyncExternalStore } from 'react'
import { useReducedMotion } from 'framer-motion'

import { getDetailLevel, subscribeDetail } from '../detailLevel'

/**
 * How much the Atlas world moves (design §8.4, §8.5):
 * - `full`: every ambient loop runs.
 * - `lite`: weak device. No loops; steam and floating pages are hidden.
 * - `static`: reduced motion. No loops; all scenery stays, at rest.
 * Every control and state cue is identical in all three.
 */
export type AtlasMotion = 'full' | 'lite' | 'static'

export function useAtlasMotion(): AtlasMotion {
  const reduced = useReducedMotion() ?? false
  const detail = useSyncExternalStore(subscribeDetail, getDetailLevel, getDetailLevel)
  if (reduced) return 'static'
  return detail === 'lite' ? 'lite' : 'full'
}
