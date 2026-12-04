import { useReducedMotion } from 'framer-motion'

import { seededRandom } from '../seededRandom'
import {
  RAIN_DEFAULT_STREAKS,
  RAIN_MAX_STREAKS,
  RAIN_SEED,
  RAIN_TILT_DEG,
} from '../stormConfig'

interface Streak {
  /** Horizontal position, % of the rain area */
  left: number
  /** Streak length in px (40–80) */
  length: number
  /** Fall duration in seconds (0.9–1.6) */
  duration: number
  /** Negative start offset, so streaks don't all start together */
  delay: number
  /** 0.25–0.45 */
  opacity: number
}

/** Fixed streak layout: identical on every render (design §6.3). */
const LAYOUT: readonly Streak[] = (() => {
  const random = seededRandom(RAIN_SEED)
  return Array.from({ length: RAIN_MAX_STREAKS }, () => ({
    left: random() * 100,
    length: 40 + random() * 40,
    duration: 0.9 + random() * 0.7,
    delay: -random() * 1.6,
    opacity: 0.25 + random() * 0.2,
  }))
})()

/** mist-blue-light (#A8C8E8) */
const STREAK_GRADIENT = 'linear-gradient(to bottom, rgba(168, 200, 232, 0), rgba(168, 200, 232, 1))'
const HAZE = 'repeating-linear-gradient(102deg, rgba(168, 200, 232, 0.07) 0 1px, transparent 1px 14px)'

export interface RainArea {
  left: string
  top: string
  width: string
  height: string
}

export interface RainProps {
  /** Number of streaks (default 48, capped at 60) */
  count?: number
  /** Restrict the rain to an area, for example the hall window. Defaults to the full layer. */
  clip?: RainArea
  className?: string
}

/**
 * Falling rain made of thin CSS streaks. With reduced motion the streaks are
 * not rendered at all; a static, faint rain haze shows instead.
 */
export function Rain({ count = RAIN_DEFAULT_STREAKS, clip, className = '' }: RainProps) {
  const reduceMotion = useReducedMotion() ?? false
  const streaks = Math.max(0, Math.min(Math.round(count), RAIN_MAX_STREAKS))
  const area = clip ?? { left: '0', top: '0', width: '100%', height: '100%' }

  return (
    <div
      aria-hidden="true"
      data-layer="rain"
      className={`pointer-events-none absolute overflow-hidden ${className}`}
      style={area}
    >
      {reduceMotion ? (
        <div data-rain-haze="" className="absolute inset-0" style={{ backgroundImage: HAZE }} />
      ) : (
        // The whole layer is tilted, so streaks fall at an angle; it is oversized to cover the corners.
        <div className="absolute" style={{ inset: '-25%', transform: `rotate(${String(RAIN_TILT_DEG)}deg)` }}>
          {LAYOUT.slice(0, streaks).map((streak, index) => (
            <div
              key={index}
              data-rain-streak=""
              data-duration={streak.duration}
              className="absolute top-0"
              style={{
                left: `${String(streak.left)}%`,
                width: 1,
                height: streak.length,
                opacity: streak.opacity,
                backgroundImage: STREAK_GRADIENT,
                animation: `rain-fall ${String(streak.duration)}s linear ${String(streak.delay)}s infinite`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
