import { motion } from 'framer-motion'

import { TRAVEL_MS } from '../hooks/atlasTiming'

export interface TravelFadeProps {
  active: boolean
}

/** A night-deep veil over the whole screen while travelling into a kingdom. Opacity only, so it is the same under reduced motion. */
export function TravelFade({ active }: TravelFadeProps) {
  if (!active) return null
  return (
    <motion.div
      aria-hidden="true"
      data-travel-fade=""
      className="pointer-events-none fixed inset-0 z-modal bg-night-deep"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: TRAVEL_MS / 1000, ease: 'easeInOut' }}
    />
  )
}
