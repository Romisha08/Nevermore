import type { CSSProperties } from 'react'

import type { EnvironmentProps } from '@core/realm/types'

import { HEARTH_INK as I } from '../../content/palette'

// The five small curiosities (design §5.6). The shell draws their buttons; these layers draw them
// and their reaction each time one is touched. Decorative; the shell shows and announces the words.

const SVG = { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMid slice', className: 'absolute inset-0 h-full w-full' } as const

type Poke = EnvironmentProps['poke']

const pop = (on: boolean, still: boolean): CSSProperties | undefined => (on && !still ? ({ animation: 'realm-bob 0.5s ease-in-out 2 alternate', '--bob': '-6px' } as CSSProperties) : undefined)

/** The window with a cat, on the near house (it stretches in the warm light). Drawn on the house's own layer. */
export function CatWindow({ poke, still }: { poke: Poke; still: boolean }) {
  const touched = poke?.id === 'cat'
  return (
    <g data-curiosity="cat" data-touched={String(touched)}>
      <ellipse cx="360" cy="380" rx="58" ry="52" fill={I.glow} opacity="0.3" />
      <path d="M326 412 V362 A34 34 0 0 1 394 362 V412 Z" fill={I.parchmentMid} />
      <path d="M332 410 V364 A28 28 0 0 1 388 364 V410 Z" fill={I.candle} />
      <rect x="318" y="410" width="84" height="8" fill={I.parchmentMid} />
      <g key={touched ? `cat-${String(poke.n)}` : 'cat'} style={pop(touched, still)}>
        <path d={touched ? 'M338 410 Q360 380 384 410 Z' : 'M342 410 Q360 394 378 410 Z'} fill={I.ink} />
        <path d="M348 398 L352 388 L357 397 M364 397 L369 388 L373 398" fill={I.ink} />
        <path d="M378 408 q14 -4 10 -18" stroke={I.ink} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <path d="M360 334 V410 M332 384 H388" stroke={I.timber} strokeWidth="3" opacity="0.7" />
    </g>
  )
}

export function Curiosities({ poke, still }: { poke: Poke; still: boolean }) {
  const touched = (id: string) => poke?.id === id
  const tick = poke?.id === 'clock' ? poke.n : 0
  return (
    <svg {...SVG} data-hh-curiosities="" data-poked={poke ? `${poke.id}:${String(poke.n)}` : ''}>
      {/* Garden gate in the railing: it opens a hand's width, and a flower patch sways inside */}
      <g data-curiosity="gate" data-touched={String(touched('gate'))}>
        <ellipse cx="1220" cy="660" rx="34" ry="6" fill={I.leaf} />
        {touched('gate') ? (
          <g>
            <circle cx="1214" cy="648" r="6" fill={I.dustyRose} />
            <circle cx="1230" cy="652" r="5" fill={I.candle} />
          </g>
        ) : null}
        <g fill="none" stroke={I.iron} strokeWidth="3" strokeLinecap="round">
          <path d={touched('gate') ? 'M1196 664 L1214 670 V612 L1196 606 Z' : 'M1196 664 H1244 V606 H1196 Z'} />
          <path d={touched('gate') ? 'M1200 640 q6 -8 10 0' : 'M1206 636 q14 -14 28 0 M1220 664 V606'} />
        </g>
      </g>
      {/* Mansion clock: the hands move one tick */}
      <g data-curiosity="clock" data-tick={String(tick)}>
        <path d={`M800 130 L${(800 + 6 * Math.cos(((tick * 30 - 90) * Math.PI) / 180)).toFixed(2)} ${(130 + 6 * Math.sin(((tick * 30 - 90) * Math.PI) / 180)).toFixed(2)}`} stroke={I.ink} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      {/* Flower box: the blossoms nod and a petal floats down */}
      <g data-curiosity="flower-box" style={pop(touched('flower-box'), still)}>
        <rect x="462" y="698" width="76" height="22" rx="3" fill={I.timberLight} stroke={I.timber} strokeWidth="2" />
        {[0, 1, 2, 3].map((k) => (
          <g key={`fbx-${String(k)}`}>
            <path d={`M${String(474 + k * 17)} 698 V${String(684 - (k % 2) * 5)}`} stroke={I.ivy} strokeWidth="2" />
            <circle cx={474 + k * 17} cy={682 - (k % 2) * 5} r="7" fill={k % 2 ? I.candle : I.dustyRose} />
          </g>
        ))}
        {touched('flower-box') ? <ellipse cx="530" cy="734" rx="5" ry="3" fill={I.dustyRose} /> : null}
      </g>
      {/* Fountain: a coin glints and a tiny splash rises */}
      <g data-curiosity="fountain">{touched('fountain') ? <circle key={`splash-${String(poke?.n)}`} cx="1080" cy="610" r="12" fill={I.moon} opacity="0.7" style={pop(true, still)} /> : null}</g>
    </svg>
  )
}
