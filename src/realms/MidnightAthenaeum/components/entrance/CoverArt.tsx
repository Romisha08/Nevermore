import { ATH_INK as I } from '../../content/palette'

const CORNER = 'M0 0 h46 c-10 4 -18 8 -22 14 c-6 4 -10 12 -14 22 c-2 -4 -6 -6 -10 -6 Z'

/**
 * The entrance book's front cover: deep red leather with an embossed gold
 * border, ornate metal corners and a raised medallion holding the sigil.
 * Drawn on a 400×560 face. Decorative.
 */
export function CoverFront() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 560" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="ent-leather" cx="0.4" cy="0.35" r="0.85">
          <stop offset="0" stopColor={I.ember} />
          <stop offset="0.7" stopColor={I.burgundy} />
          <stop offset="1" stopColor={I.plum} />
        </radialGradient>
      </defs>
      <rect width="400" height="560" rx="14" fill="url(#ent-leather)" />
      {/* The rounded spine edge, lit from the left */}
      <rect width="34" height="560" fill={I.burgundy} />
      <rect x="6" width="5" height="560" fill={I.rose} opacity="0.25" />
      {[90, 280, 470].map((y) => (
        <rect key={`band-${String(y)}`} y={y} width="34" height="14" fill={I.gold} opacity="0.85" />
      ))}
      {/* Embossed double border */}
      <rect x="56" y="30" width="318" height="500" rx="10" fill="none" stroke={I.gold} strokeWidth="5" />
      <rect x="70" y="44" width="290" height="472" rx="8" fill="none" stroke={I.gold} strokeWidth="2" opacity="0.7" />
      {/* Scrollwork at the top and bottom */}
      {[100, 460].map((y) => (
        <path key={`scroll-${String(y)}`} d={`M120 ${String(y)} q40 -26 95 0 q55 26 95 0`} fill="none" stroke={I.gold} strokeWidth="3" opacity="0.8" />
      ))}
      {/* The raised medallion and its sigil */}
      <circle cx="215" cy="280" r="96" fill={I.burgundy} stroke={I.gold} strokeWidth="7" />
      <circle cx="215" cy="280" r="80" fill="none" stroke={I.amberLight} strokeWidth="2" opacity="0.6" />
      <g transform="translate(215 280)" fill={I.gold}>
        {[0, 90, 180, 270].map((a) => (
          <path key={`arm-${String(a)}`} d="M0 -14 C-10 -26 -20 -30 -14 -46 C-22 -50 -24 -60 -16 -66 L0 -76 L16 -66 C24 -60 22 -50 14 -46 C20 -30 10 -26 0 -14 Z" transform={`rotate(${String(a)})`} />
        ))}
        <circle r="12" fill={I.amberLight} />
      </g>
      {/* Ornate metal corners */}
      <path d={CORNER} fill={I.gold} transform="translate(46 20)" />
      <path d={CORNER} fill={I.gold} transform="translate(386 20) scale(-1 1)" />
      <path d={CORNER} fill={I.gold} transform="translate(46 540) scale(1 -1)" />
      <path d={CORNER} fill={I.gold} transform="translate(386 540) scale(-1 -1)" />
      {/* A soft sheen across the leather */}
      <path d="M40 0 L160 0 L40 300 Z" fill={I.ghost} opacity="0.06" />
    </svg>
  )
}

/** The inside of the cover: a marbled endpaper. */
export function CoverBack() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 560" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <rect width="400" height="560" rx="14" fill={I.burgundy} />
      <rect x="18" y="18" width="364" height="524" rx="6" fill={I.teal} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={`marble-${String(i)}`} d={`M18 ${String(60 + i * 56)} q90 -30 180 0 t184 0`} fill="none" stroke={i % 2 ? I.seaGlass : I.gold} strokeWidth="3" opacity="0.4" />
      ))}
    </svg>
  )
}

/** One page: warm paper with lines of text and a little drawn initial. */
export function PageFace({ seed }: { seed: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 560" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <rect width="400" height="560" fill={I.ivory} />
      <rect width="40" height="560" fill={I.paperDark} opacity="0.35" />
      <rect x="70" y="60" width="70" height="70" rx="6" fill="none" stroke={I.gold} strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={`line-${String(i)}`} x={i < 2 ? 160 : 70} y={70 + i * 34} width={(i + seed) % 3 === 0 ? 200 : 260 - (i < 2 ? 90 : 0)} height="8" rx="4" fill={I.paperDark} opacity="0.6" />
      ))}
    </svg>
  )
}
