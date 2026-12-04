import { WILDS_INK } from '../content/palette'

// Small carved glyphs for stones, fireflies and riddle chips. Each glyph is a
// distinct shape (never told apart by colour alone). Drawn in a 24×24 box.

export type GlyphName =
  | 'mushroom'
  | 'leaf'
  | 'acorn'
  | 'fern'
  | 'moon'
  | 'star'
  | 'rabbit'
  | 'duck'
  | 'deer'
  | 'drop'
  | 'flower'

const PATHS: Record<GlyphName, string> = {
  mushroom: 'M4 12a8 7 0 0 1 16 0zM10 12h4v7h-4z',
  leaf: 'M5 19C5 10 11 4 20 4c0 9-6 15-15 15zm0 0 9-9',
  acorn: 'M6 9h12a6 6 0 0 1-6 6 6 6 0 0 1-6-6zM12 15v4M7 9c0-3 10-3 10 0',
  fern: 'M12 21V4M12 7l-5-2M12 7l5-2M12 11l-6-2M12 11l6-2M12 15l-5-2M12 15l5-2',
  moon: 'M16 4a8 8 0 1 0 4 12A7 7 0 0 1 16 4z',
  star: 'M12 2.5l2.8 6.2 6.7.6-5.1 4.4 1.6 6.6L12 16.8 6 20.3l1.6-6.6-5.1-4.4 6.7-.6z',
  rabbit: 'M9 4c-1 3 0 6 1 7M15 4c1 3 0 6-1 7M7 16a5 5 0 0 1 10 0 3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z',
  duck: 'M14 6a3 3 0 1 1-1 5c4 0 7 2 7 5a4 4 0 0 1-4 3H8c-3 0-4-3-2-5M17 8h3',
  deer: 'M8 3v4l-3 1M8 5l2 2M16 3v4l3 1M16 5l-2 2M9 10h6l1 5-4 5-4-5z',
  drop: 'M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z',
  flower: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3',
}

const FILLED: ReadonlySet<GlyphName> = new Set(['mushroom', 'moon', 'star', 'drop', 'acorn'])

export interface GlyphProps {
  name: GlyphName
  size?: number
  colour?: string
  className?: string
}

/** A decorative glyph; the control that holds it carries the name. */
export function Glyph({ name, size = 24, colour = WILDS_INK.amberLight, className = '' }: GlyphProps) {
  const filled = FILLED.has(name)
  return (
    <svg aria-hidden="true" data-glyph={name} viewBox="0 0 24 24" width={size} height={size} className={className}>
      <path
        d={PATHS[name]}
        fill={filled ? colour : 'none'}
        fillOpacity={filled ? 0.85 : 1}
        stroke={colour}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
