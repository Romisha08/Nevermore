import type { CSSProperties } from 'react'

import { WILDS_INK } from '../../content/palette'

export interface CuriositiesProps {
  poke: { id: string; n: number } | null
  still: boolean
}

/** One-off reactions (transform and opacity only). Under Still scene they show their end state. */
const once = (still: boolean, name: string, ms: number, count = 1): CSSProperties =>
  still ? {} : { animation: `${name} ${String(ms)}ms ease-in-out ${String(count)}${count % 2 === 0 ? ' alternate' : ''}` }

/**
 * The optional curiosities' sprites and their small reactions (design §5.1).
 * The buttons are the shell's hotspots; these are only the pictures.
 */
export function Curiosities({ poke, still }: CuriositiesProps) {
  const at = (id: string) => (poke?.id === id ? poke.n : 0)
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-curiosities="">
      {/* Sleepy owl on its branch */}
      <path d="M1120 270 L1250 262" stroke={WILDS_INK.forest} strokeWidth="10" strokeLinecap="round" />
      <g key={`owl-${String(at('owl'))}`} data-poked={String(at('owl') > 0)} style={{ transformOrigin: '1180px 250px', ...(at('owl') ? once(still, 'realm-sway', 600, 2) : {}) }}>
        <ellipse cx="1180" cy="240" rx="18" ry="24" fill={WILDS_INK.elevated} stroke={WILDS_INK.stone} strokeWidth="2" />
        <circle cx="1172" cy="234" r="5" fill={WILDS_INK.amberLight} opacity={at('owl') ? 1 : 0.4} />
        <circle cx="1188" cy="234" r="5" fill={WILDS_INK.amberLight} opacity={at('owl') ? 1 : 0.4} />
      </g>
      {/* Pond: a ripple, then a water lily opens */}
      {at('pond') ? (
        <g key={`pond-${String(at('pond'))}`} data-poked="true">
          <ellipse cx="330" cy="640" rx="70" ry="18" fill="none" stroke={WILDS_INK.moon} strokeWidth="2" style={{ transformOrigin: '330px 640px', ...once(still, 'realm-ripple', 1600) }} opacity={still ? 0.4 : undefined} />
          <circle cx="360" cy="640" r="9" fill={WILDS_INK.ghost} stroke={WILDS_INK.mossLight} strokeWidth="2" />
        </g>
      ) : null}
      {/* Mushroom ring lights in a ripple */}
      <g key={`ring-${String(at('mushroom-ring'))}`} data-poked={String(at('mushroom-ring') > 0)}>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle
            key={`ring-cap-${String(i)}`}
            cx={390 + i * 16}
            cy={724 + (i % 2) * 6}
            r="6"
            fill={WILDS_INK.gold}
            opacity={at('mushroom-ring') ? (still ? 0.9 : undefined) : 0.25}
            style={at('mushroom-ring') && !still ? { animation: `realm-glint 500ms ease-in-out ${String(i * 120)}ms 2 alternate` } : undefined}
          />
        ))}
      </g>
      {/* The hanging lantern glows brighter */}
      {at('lantern') ? (
        <circle key={`lamp-${String(at('lantern'))}`} data-poked="true" cx="1130" cy="436" r="40" fill={WILDS_INK.gold} opacity={still ? 0.35 : undefined} style={once(still, 'realm-glint', 1500, 2)} />
      ) : null}
      {/* A little door opens and a mouse waves */}
      <rect x="1228" y="540" width="24" height="34" rx="10" fill={WILDS_INK.nightMid} stroke={WILDS_INK.stone} strokeWidth="2" />
      {at('house-door') ? (
        <g key={`door-${String(at('house-door'))}`} data-poked="true" style={once(still, 'realm-bob', 900, 2)}>
          <circle cx="1240" cy="560" r="7" fill={WILDS_INK.ghost} />
          <circle cx="1235" cy="553" r="3" fill={WILDS_INK.ghost} />
          <circle cx="1245" cy="553" r="3" fill={WILDS_INK.ghost} />
        </g>
      ) : null}
    </svg>
  )
}
