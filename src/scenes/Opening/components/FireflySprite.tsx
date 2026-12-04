import { useId } from 'react'

export interface FireflySpriteProps {
  /** Insect size in px (body and wings) */
  size: number
  /** Index of the firefly: drives small, fixed variations in heading, wings and glow */
  variant: number
  /** Show a few tiny sparkles around this firefly */
  sparkles?: boolean
  /** Reduced motion: sparkles stay still */
  reduceMotion: boolean
}

/** Tiny 4-point sparkle shape */
const SPARKLE_CLIP = 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)'
const SPARKLE_SPOTS = [
  { x: -0.85, y: -0.55, size: 5, delay: 0 },
  { x: 0.9, y: 0.1, size: 4, delay: -1.1 },
  { x: -0.35, y: 0.95, size: 3, delay: -2 },
]

/**
 * A tiny, delicate magical firefly: a small glowing lavender abdomen, a dark
 * thorax and one pair of faint translucent wings. The soft halo around it
 * (drawn by the parent) is the main visual; the insect is only a hint.
 * Drawn once per firefly at a fixed heading; all movement and pulsing stay on
 * the wrappers around it.
 */
export function FireflySprite({ size, variant, sparkles = false, reduceMotion }: FireflySpriteProps) {
  // Gradient ids must be unique and plain (React ids contain characters that url(#…) may not accept).
  const id = `ff${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  // Small fixed variations, so no two fireflies look identical.
  const heading = ((variant * 37) % 50) - 25
  const wingScale = 0.9 + ((variant * 13) % 5) / 20
  const glow = 0.82 + ((variant * 7) % 4) / 17

  return (
    <>
      <svg
        aria-hidden="true"
        data-firefly-body=""
        viewBox="0 0 40 40"
        width={size}
        height={size}
        // max-w-none: the global `svg { max-width: 100% }` would resolve against the zero-width anchor and collapse the insect to 0 px.
        className="absolute left-0 top-0 max-w-none -translate-x-1/2 -translate-y-1/2 overflow-visible"
        style={{ rotate: `${String(heading)}deg` }}
      >
        <defs>
          <radialGradient id={`${id}-abdomen`} cx="50%" cy="58%" r="60%">
            <stop offset="0" stopColor="#FBF7EE" />
            <stop offset="0.35" stopColor="#C4A8FF" />
            <stop offset="1" stopColor="#9B6DFF" />
          </radialGradient>
        </defs>

        {/* One pair of small, faint wings: a hint of an insect, never the main feature */}
        <g transform={`translate(20 17) scale(${String(wingScale)}) translate(-20 -17)`}>
          <ellipse cx="15.2" cy="16.2" rx="5" ry="2.6" transform="rotate(-24 15.2 16.2)" fill="#EEF0F8" fillOpacity="0.14" stroke="#C4A8FF" strokeOpacity="0.4" strokeWidth="0.6" />
          <ellipse cx="24.8" cy="16.2" rx="5" ry="2.6" transform="rotate(24 24.8 16.2)" fill="#EEF0F8" fillOpacity="0.14" stroke="#C4A8FF" strokeOpacity="0.4" strokeWidth="0.6" />
        </g>

        {/* A tiny dark thorax */}
        <ellipse cx="20" cy="16" rx="1.7" ry="2.2" fill="#2E2654" fillOpacity="0.85" />
        {/* The small glowing abdomen with two faint segment lines */}
        <ellipse cx="20" cy="22" rx="2.6" ry="4.2" fill={`url(#${id}-abdomen)`} opacity={glow} />
        <path d="M18 21 Q 20 21.8 22 21 M17.9 23.3 Q 20 24.1 22.1 23.3" fill="none" stroke="#7B3FA0" strokeOpacity="0.35" strokeWidth="0.4" />
      </svg>

      {sparkles &&
        SPARKLE_SPOTS.map((spark, i) => (
          <span
            key={i}
            aria-hidden="true"
            data-firefly-sparkle=""
            className={`absolute bg-ghost-white ${reduceMotion ? 'opacity-60' : 'animate-firefly-sparkle'}`}
            style={{
              left: spark.x * size,
              top: spark.y * size,
              width: spark.size,
              height: spark.size,
              marginLeft: -spark.size / 2,
              marginTop: -spark.size / 2,
              clipPath: SPARKLE_CLIP,
              ...(reduceMotion
                ? {}
                : { animationDelay: `${String(spark.delay - variant * 0.37)}s`, animationDuration: `${String(2.6 + (variant % 3) * 0.5)}s` }),
            }}
          />
        ))}
    </>
  )
}
