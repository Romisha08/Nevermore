import type { CSSProperties } from 'react'

import { ATH_INK as I } from '../../content/palette'
import { Candle, Glow } from '../art/libraryKit'

export interface CuriositiesProps {
  poke: { id: string; n: number } | null
  still: boolean
}

/** One-off reactions (transform and opacity only). Under Still scene they show their end state. */
const once = (still: boolean, name: string, ms: number, count = 1): CSSProperties =>
  still ? {} : { animation: `${name} ${String(ms)}ms ease-in-out ${String(count)}${count % 2 === 0 ? ' alternate' : ''}` }

/**
 * The optional curiosities' sprites and their small reactions (design §5.2,
 * visual direction update). The buttons are the shell's hotspots; these are
 * only the pictures. The statue itself is drawn with the floor.
 */
export function Curiosities({ poke, still }: CuriositiesProps) {
  const at = (id: string) => (poke?.id === id ? poke.n : 0)
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-curiosities="">
      {/* A tall candle on the right shelves: its flame stretches */}
      <g key={`candle-${String(at('candle'))}`} data-poked={String(at('candle') > 0)} style={{ transformOrigin: '1180px 610px', ...(at('candle') ? once(still, 'realm-flame', 500, 4) : {}) }}>
        <Candle x={1180} y={616} s={at('candle') ? 1.5 : 1.1} animate={false} />
      </g>
      {/* The little door low in the left shelves, with a lit room behind */}
      <g data-poked={String(at('hidden-door') > 0)}>
        {at('hidden-door') ? <Glow x={380} y={470} r={44} colour={I.glow} strength={0.8} /> : null}
        <path d="M364 498 V454 a16 16 0 0 1 32 0 V498 Z" fill={at('hidden-door') ? I.amberLight : I.woodDark} />
        <path
          key={`door-${String(at('hidden-door'))}`}
          d="M364 498 V454 a16 16 0 0 1 32 0 V498 Z"
          fill={I.wood}
          stroke={I.gold}
          strokeWidth="1.5"
          style={{ transformOrigin: '364px 476px', transformBox: 'view-box', ...(at('hidden-door') ? once(still, 'realm-sway', 900, 2) : {}), ...(at('hidden-door') && still ? { opacity: 0.4 } : {}) }}
        />
      </g>
      {/* The brass globe on its stand by the right shelves */}
      <path d="M1230 704 V748 M1204 750 H1256" stroke={I.gold} strokeWidth="5" strokeLinecap="round" />
      <g key={`globe-${String(at('globe'))}`} data-poked={String(at('globe') > 0)} style={{ transformOrigin: '1230px 670px', ...(at('globe') ? once(still, 'realm-gear-spin', 1600) : {}) }}>
        <circle cx="1230" cy="670" r="34" fill={I.teal} stroke={I.gold} strokeWidth="4" />
        <path d="M1206 656 q14 -8 22 4 q8 12 -6 18 M1238 648 q14 6 8 22" fill={I.mossLight} opacity="0.8" />
        <ellipse cx="1230" cy="670" rx="34" ry="10" fill="none" stroke={I.gold} strokeWidth="1.5" opacity="0.7" />
        {at('globe') ? <circle cx="1250" cy="660" r="4" fill={I.amberLight} /> : null}
      </g>
      {/* A book flying near the dome: it flips open and letters sparkle out */}
      <g key={`fbook-${String(at('floating-book'))}`} data-poked={String(at('floating-book') > 0)}>
        <Glow x={470} y={232} r={50} colour={I.glow} strength={0.35} />
        <path d="M470 234 C456 224 438 224 428 230 V252 C438 246 456 246 470 254 Z" fill={I.burgundy} />
        <path d="M470 234 C484 224 502 224 512 230 V252 C502 246 484 246 470 254 Z" fill={at('floating-book') ? I.ivory : I.burgundy} />
        {at('floating-book')
          ? [0, 1, 2, 3].map((i) => (
              <circle key={`spark-${String(i)}`} cx={450 + i * 14} cy={214 - (i % 2) * 10} r="3" fill={I.amberLight} style={once(still, 'realm-mote-rise', 1400)} opacity={still ? 0.8 : undefined} />
            ))
          : null}
      </g>
      {/* The statue turns a stone page: a soft glint on its book */}
      {at('statue') ? (
        <g key={`statue-${String(at('statue'))}`} data-poked="true">
          <Glow x={500} y={628} r={34} colour={I.sigil} strength={0.9} />
          <path d="M500 628 l20 -10 v12 l-20 8 Z" fill={I.ivory} style={once(still, 'realm-page-flutter', 700, 2)} />
        </g>
      ) : null}
    </svg>
  )
}
