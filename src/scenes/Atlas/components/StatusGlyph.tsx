import { COLOR_LANTERN_AMBER, COLOR_LANTERN_AMBER_LIGHT, COLOR_MOON_PURPLE_LIGHT, COLOR_NIGHT_DEEP } from '@core/tokens'

import type { KingdomStatus } from '../atlasContent'

export interface StatusGlyphProps {
  status: KingdomStatus
  /** Chip size in px (24 on the map, 20 in lists). */
  size?: number
  className?: string
}

/**
 * The kingdom status badge (design §5.7, §6). Unvisited: a four-point sparkle,
 * an invitation. Visited: a small lit lantern. The two differ by shape, not
 * only colour, and sit on a night-deep chip so they keep 3:1 over any art.
 * Decorative: the status is always in text beside it.
 */
export function StatusGlyph({ status, size = 24, className = '' }: StatusGlyphProps) {
  return (
    <span
      aria-hidden="true"
      data-glyph={status}
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size, background: 'rgb(13 10 26 / 0.85)', boxShadow: `0 0 0 1px ${COLOR_NIGHT_DEEP}` }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.75} height={size * 0.75} aria-hidden="true">
        {status === 'unvisited' ? (
          <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill={COLOR_MOON_PURPLE_LIGHT} />
        ) : (
          <g>
            <rect x="9" y="3" width="6" height="3" rx="1" fill={COLOR_LANTERN_AMBER} />
            <path d="M7 7 H17 L16 19 H8 Z" fill={COLOR_LANTERN_AMBER} />
            <ellipse cx="12" cy="13" rx="3" ry="4" fill={COLOR_LANTERN_AMBER_LIGHT} />
            <rect x="7" y="19" width="10" height="2" rx="1" fill={COLOR_LANTERN_AMBER} />
          </g>
        )}
      </svg>
    </span>
  )
}
