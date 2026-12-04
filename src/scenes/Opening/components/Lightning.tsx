import { motion } from 'framer-motion'

import {
  LIGHTNING_GLOW_MS,
  LIGHTNING_GLOW_OPACITY,
  LIGHTNING_GLOW_TIMES,
  LIGHTNING_RGB,
  STORM_TINT_OPACITY,
} from '../stormConfig'

/** A soft brightening of the sky behind the clouds: mist-blue-light, never white. */
const GLOW_BACKGROUND = `radial-gradient(ellipse 70% 55% at 58% 24%, rgba(${LIGHTNING_RGB}, 1) 0%, rgba(${LIGHTNING_RGB}, 0.45) 40%, rgba(${LIGHTNING_RGB}, 0) 78%)`
const TINT_BACKGROUND = `rgb(${LIGHTNING_RGB})`

export interface LightningProps {
  /** From useThunder: increments for each glow; 0 shows nothing */
  strikeKey: number
  /** From useThunder: reduced-motion storm-glow tint is on */
  stormTint: boolean
  /** Reduced motion: show the static tint instead of the animated glow */
  reducedMotion: boolean
}

/**
 * The lightning layer (design §6.1 layer 3, §6.5). Sits behind the clouds and
 * castle, so they show as silhouettes when the sky brightens.
 */
export function Lightning({ strikeKey, stormTint, reducedMotion }: LightningProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {reducedMotion
        ? stormTint && (
            // Two fixed states only: on at 15% or not rendered. No tween.
            <div
              data-storm-tint=""
              className="absolute inset-0"
              style={{ background: TINT_BACKGROUND, opacity: STORM_TINT_OPACITY, transition: 'none' }}
            />
          )
        : strikeKey > 0 && (
            <motion.div
              key={strikeKey}
              data-lightning-glow=""
              className="absolute inset-0"
              style={{ background: GLOW_BACKGROUND }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [...LIGHTNING_GLOW_OPACITY] }}
              transition={{ duration: LIGHTNING_GLOW_MS / 1000, times: [...LIGHTNING_GLOW_TIMES], ease: 'easeOut' }}
            />
          )}
    </div>
  )
}
