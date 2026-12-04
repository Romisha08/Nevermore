import type { ReactElement } from 'react'

import { ATH_INK as I } from '../palette'

// Everyday and storybook things for words and story pages, on a 64×64 box.

const pane = (x: number, y: number, lit: boolean) => <rect x={x} y={y} width="8" height="8" rx="1" fill={lit ? I.amberLight : I.smoky} stroke={I.woodDark} strokeWidth="1" />

const house = (lit: boolean) => (
  <g>
    <path d="M10 30 L32 12 L54 30 Z" fill={I.ember} />
    <rect x="14" y="30" width="36" height="26" fill={I.paperMid} />
    <rect x="28" y="40" width="8" height="16" rx="3" fill={I.wood} />
    {pane(17, 35, lit)}
    {pane(39, 35, lit)}
    <rect x="42" y="16" width="6" height="10" fill={I.wood} />
  </g>
)

export const THINGS: Record<string, () => ReactElement> = {
  hat: () => (
    <g>
      <ellipse cx="32" cy="48" rx="26" ry="7" fill={I.plum} />
      <path d="M18 48 L22 16 Q32 10 42 16 L46 48 Z" fill={I.velvet} />
      <path d="M20 40 Q32 44 44 40 V46 Q32 50 20 46 Z" fill={I.gold} />
    </g>
  ),
  bed: () => (
    <g>
      <rect x="6" y="24" width="6" height="32" rx="2" fill={I.wood} />
      <rect x="52" y="34" width="6" height="22" rx="2" fill={I.wood} />
      <rect x="10" y="38" width="44" height="12" rx="3" fill={I.mist} />
      <rect x="12" y="32" width="14" height="8" rx="4" fill={I.ghost} />
      <path d="M26 38 H54 V50 H26 Z" fill={I.violetLight} />
    </g>
  ),
  cup: () => (
    <g>
      <path d="M14 22 H44 L40 52 Q38 56 34 56 H24 Q20 56 18 52 Z" fill={I.mistLight} />
      <path d="M44 28 q12 0 10 10 q-2 8 -12 8" fill="none" stroke={I.mistLight} strokeWidth="4" />
      <path d="M18 30 H42" stroke={I.mist} strokeWidth="3" />
      <path d="M24 16 q-4 -6 0 -10 M34 16 q-4 -6 0 -10" fill="none" stroke={I.moon} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  bus: () => (
    <g>
      <rect x="6" y="16" width="52" height="34" rx="6" fill={I.amber} />
      {[11, 23, 35].map((x) => (
        <rect key={`w-${String(x)}`} x={x} y="21" width="9" height="10" rx="2" fill={I.mistLight} />
      ))}
      <rect x="47" y="21" width="7" height="20" rx="2" fill={I.mistLight} />
      <path d="M6 38 H58" stroke={I.copper} strokeWidth="2" />
      <circle cx="18" cy="52" r="6" fill={I.ink} />
      <circle cx="46" cy="52" r="6" fill={I.ink} />
      <circle cx="18" cy="52" r="2" fill={I.moon} />
      <circle cx="46" cy="52" r="2" fill={I.moon} />
    </g>
  ),
  book: () => (
    <g>
      <path d="M32 18 C24 12 12 12 6 16 V52 C12 48 24 48 32 54 Z" fill={I.paper} />
      <path d="M32 18 C40 12 52 12 58 16 V52 C52 48 40 48 32 54 Z" fill={I.paperMid} />
      <path d="M12 24 h14 M12 30 h14 M12 36 h10 M38 24 h14 M38 30 h14 M38 36 h10" stroke={I.paperDark} strokeWidth="1.6" />
      <path d="M32 18 V54" stroke={I.gold} strokeWidth="2" />
    </g>
  ),
  kite: () => (
    <g>
      <path d="M32 4 L50 24 L32 46 L14 24 Z" fill={I.ember} />
      <path d="M32 4 V46 M14 24 H50" stroke={I.amberLight} strokeWidth="2" />
      <path d="M32 46 q-6 6 0 10 q6 4 0 8" fill="none" stroke={I.paperDark} strokeWidth="1.6" />
      <path d="M28 52 l4 2 l4 -2 M28 60 l4 2 l4 -2" fill="none" stroke={I.amberLight} strokeWidth="2" />
    </g>
  ),
  plane: () => (
    <g>
      <path d="M6 34 Q6 28 14 28 H50 Q60 30 60 34 Q60 38 50 40 H14 Q6 40 6 34 Z" fill={I.ghost} />
      <path d="M28 28 L36 10 H42 L40 28 Z M28 40 L36 56 H42 L40 40 Z M10 28 L6 18 H12 L18 28 Z" fill={I.mist} />
      {[42, 48].map((x) => (
        <circle key={`pw-${String(x)}`} cx={x} cy="33" r="2" fill={I.mist} />
      ))}
    </g>
  ),
  house: () => house(false),
  houseLit: () => (
    <g>
      <circle cx="32" cy="38" r="28" fill={I.glow} opacity="0.18" />
      {house(true)}
    </g>
  ),
  bricks: () => (
    <g>
      {[
        [10, 46],
        [30, 46],
        [20, 36],
        [40, 36],
        [30, 26],
      ].map(([x, y]) => (
        <rect key={`b-${String(x)}-${String(y)}`} x={x} y={y} width="18" height="9" rx="1.5" fill={I.ember} stroke={I.burgundy} strokeWidth="1.4" />
      ))}
    </g>
  ),
  walls: () => (
    <g>
      <rect x="14" y="26" width="36" height="30" fill={I.paperMid} />
      <path d="M14 34 H50 M14 42 H50 M14 50 H50 M26 26 v8 M38 34 v8 M26 42 v8" stroke={I.paperDark} strokeWidth="1.4" />
      <rect x="28" y="40" width="8" height="16" rx="3" fill={I.wood} />
    </g>
  ),
  boat: () => (
    <g>
      <path d="M8 40 H56 L48 52 H16 Z" fill={I.woodLight} />
      <path d="M32 40 V8" stroke={I.wood} strokeWidth="2.4" />
      <path d="M33 10 L52 36 H33 Z" fill={I.paper} />
      <path d="M31 14 L16 36 H31 Z" fill={I.rose} />
      <path d="M4 56 q7 -4 14 0 t14 0 t14 0 t14 0" fill="none" stroke={I.mist} strokeWidth="2" />
    </g>
  ),
  cake: () => (
    <g>
      <rect x="12" y="32" width="40" height="22" rx="3" fill={I.paperMid} />
      <path d="M12 36 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0" fill={I.rose} />
      <rect x="18" y="22" width="28" height="12" rx="3" fill={I.rose} />
      <path d="M32 22 v-8" stroke={I.mistLight} strokeWidth="3" />
      <path d="M32 8 q-3 4 0 6 q3 -2 0 -6" fill={I.amberLight} />
      <ellipse cx="32" cy="56" rx="26" ry="4" fill={I.moon} />
    </g>
  ),
  castle: () => (
    <g>
      <path d="M10 56 V24 h8 v-6 h4 v6 h4 v-6 h4 v6 h4 v-6 h4 v6 h4 v-6 h4 v6 h4 V56 Z" fill={I.moon} />
      <path d="M8 24 L14 10 L20 24 Z M44 24 L50 10 L56 24 Z" fill={I.violet} />
      <path d="M26 56 V44 a6 6 0 0 1 12 0 V56 Z" fill={I.wood} />
      <rect x="15" y="32" width="5" height="8" rx="2.5" fill={I.amberLight} />
      <rect x="44" y="32" width="5" height="8" rx="2.5" fill={I.amberLight} />
      <path d="M50 10 V4 l6 2 l-6 2" fill={I.ember} stroke={I.ember} strokeWidth="1" />
    </g>
  ),
  market: () => (
    <g>
      <path d="M6 22 L12 10 H52 L58 22 Z" fill={I.ember} />
      {[6, 18, 30, 42].map((x) => (
        <path key={`aw-${String(x)}`} d={`M${String(x + 6)} 10 L${String(x + 4)} 22 H${String(x + 10)} L${String(x + 12)} 10 Z`} fill={I.paper} />
      ))}
      <path d="M6 22 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 4 0" fill={I.ember} />
      <path d="M10 26 V56 M54 26 V56" stroke={I.wood} strokeWidth="3" />
      <rect x="8" y="40" width="48" height="16" fill={I.woodLight} />
      {[16, 26, 38, 48].map((x, i) => (
        <circle key={`fruit-${String(x)}`} cx={x} cy="38" r="5" fill={i % 2 ? I.amber : I.ember} />
      ))}
    </g>
  ),
  bridge: () => (
    <g>
      <path d="M2 50 Q32 18 62 50" fill="none" stroke={I.woodLight} strokeWidth="8" />
      <path d="M8 44 V30 M20 34 V22 M32 30 V18 M44 34 V22 M56 44 V30" stroke={I.wood} strokeWidth="2.4" />
      <path d="M8 30 Q32 6 56 30" fill="none" stroke={I.wood} strokeWidth="2" />
      <path d="M2 58 q8 -4 16 0 t16 0 t16 0 t14 0" fill="none" stroke={I.mist} strokeWidth="2.4" />
    </g>
  ),
  candle: () => (
    <g>
      <ellipse cx="32" cy="56" rx="16" ry="4" fill={I.gold} />
      <rect x="25" y="24" width="14" height="32" rx="2" fill={I.paper} />
      <path d="M25 30 q4 4 0 8" fill="none" stroke={I.paperMid} strokeWidth="2" />
      <path d="M32 24 v-4" stroke={I.ink} strokeWidth="1.6" />
      <path d="M32 6 C26 14 28 20 32 20 C36 20 38 14 32 6 Z" fill={I.amberLight} />
      <circle cx="32" cy="16" r="12" fill={I.glow} opacity="0.25" />
    </g>
  ),
  key: () => (
    <g>
      <circle cx="18" cy="32" r="11" fill="none" stroke={I.gold} strokeWidth="5" />
      <path d="M29 32 H58 M50 32 v8 M42 32 v6" stroke={I.gold} strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  door: () => (
    <g>
      <path d="M16 60 V22 a16 16 0 0 1 32 0 V60 Z" fill={I.wood} />
      <path d="M22 60 V24 a10 10 0 0 1 20 0 V60" fill="none" stroke={I.woodLight} strokeWidth="2" />
      <circle cx="40" cy="42" r="2.6" fill={I.gold} />
      <path d="M48 60 L58 56 V18 L48 22" fill={I.amberLight} opacity="0.7" />
    </g>
  ),
  chest: () => (
    <g>
      <circle cx="32" cy="26" r="18" fill={I.glow} opacity="0.25" />
      <rect x="10" y="30" width="44" height="24" rx="3" fill={I.woodLight} />
      <path d="M10 30 Q32 12 54 30 Z" fill={I.wood} />
      <path d="M10 30 H54 M32 30 V54" stroke={I.gold} strokeWidth="3" />
      <rect x="28" y="34" width="8" height="8" rx="1.5" fill={I.gold} />
      <circle cx="20" cy="22" r="2.4" fill={I.amberLight} />
      <circle cx="44" cy="22" r="2" fill={I.amberLight} />
    </g>
  ),
  smile: () => (
    <g>
      <circle cx="32" cy="32" r="22" fill={I.amberLight} />
      <circle cx="24" cy="28" r="3" fill={I.ink} />
      <circle cx="40" cy="28" r="3" fill={I.ink} />
      <path d="M20 36 q12 12 24 0" fill="none" stroke={I.ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="18" cy="38" r="3.5" fill={I.rose} opacity="0.7" />
      <circle cx="46" cy="38" r="3.5" fill={I.rose} opacity="0.7" />
    </g>
  ),
  bath: () => (
    <g>
      <path d="M6 30 H58 V40 Q58 54 44 54 H20 Q6 54 6 40 Z" fill={I.ghost} />
      <path d="M14 54 l-2 6 M50 54 l2 6" stroke={I.gold} strokeWidth="3" strokeLinecap="round" />
      {[14, 22, 30, 38, 46].map((x, i) => (
        <circle key={`bub-${String(x)}`} cx={x} cy={26 - (i % 2) * 6} r={4 + (i % 3)} fill={I.mistLight} opacity="0.8" />
      ))}
    </g>
  ),
  towel: () => (
    <g>
      <path d="M8 12 H56" stroke={I.wood} strokeWidth="4" strokeLinecap="round" />
      <path d="M14 12 H50 V54 Q32 58 14 54 Z" fill={I.mist} />
      <path d="M14 44 H50 M14 48 H50" stroke={I.ghost} strokeWidth="2" />
    </g>
  ),
  basket: () => (
    <g>
      <path d="M14 30 Q32 2 50 30" fill="none" stroke={I.woodLight} strokeWidth="4" />
      {[20, 30, 40, 26, 36].map((x, i) => (
        <circle key={`ap-${String(i)}`} cx={x} cy={i < 3 ? 30 : 24} r="6" fill={I.ember} />
      ))}
      <path d="M8 30 H56 L50 56 H14 Z" fill={I.honey} />
      <path d="M12 38 H52 M14 46 H50" stroke={I.woodLight} strokeWidth="2" />
    </g>
  ),
  bowl: () => (
    <g>
      <path d="M40 10 L30 34" stroke={I.woodLight} strokeWidth="4" strokeLinecap="round" />
      <path d="M6 30 H58 Q56 54 32 54 Q8 54 6 30 Z" fill={I.mist} />
      <ellipse cx="32" cy="30" rx="26" ry="5" fill={I.paperMid} />
      <path d="M14 40 q18 6 36 0" fill="none" stroke={I.mistLight} strokeWidth="2" />
    </g>
  ),
  oven: () => (
    <g>
      <rect x="8" y="10" width="48" height="48" rx="5" fill={I.elevated} />
      <rect x="14" y="24" width="36" height="26" rx="3" fill={I.ember} opacity="0.6" />
      <rect x="18" y="28" width="28" height="18" rx="2" fill={I.amberLight} opacity="0.55" />
      {[18, 28, 38, 48].map((x) => (
        <circle key={`knob-${String(x)}`} cx={x} cy="17" r="2.4" fill={I.moon} />
      ))}
    </g>
  ),
  pyjamas: () => (
    <g>
      <path d="M18 8 H46 L58 20 L50 28 L46 24 V36 H18 V24 L14 28 L6 20 Z" fill={I.violetLight} />
      <path d="M18 36 H46 L44 60 H34 L32 44 L30 60 H20 Z" fill={I.violet} />
      {[[24, 16], [38, 22], [28, 28]].map(([x, y]) => (
        <circle key={`dot-${String(x)}`} cx={x} cy={y} r="2" fill={I.amberLight} />
      ))}
    </g>
  ),
  spade: () => (
    <g>
      <path d="M32 4 V36" stroke={I.woodLight} strokeWidth="4" strokeLinecap="round" />
      <path d="M24 4 H40" stroke={I.woodLight} strokeWidth="4" strokeLinecap="round" />
      <path d="M20 36 H44 V48 Q32 62 20 48 Z" fill={I.moon} />
      <path d="M2 58 H62" stroke={I.wood} strokeWidth="4" />
    </g>
  ),
  wateringCan: () => (
    <g>
      <path d="M14 26 H40 V52 H14 Z" fill={I.moss} />
      <path d="M40 34 L56 20" stroke={I.moss} strokeWidth="4" strokeLinecap="round" />
      <path d="M18 26 Q27 12 36 26" fill="none" stroke={I.moss} strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <path key={`dr-${String(i)}`} d={`M${String(56 + i * 2)} ${String(26 + i * 8)} v4`} stroke={I.mistLight} strokeWidth="2" strokeLinecap="round" />
      ))}
    </g>
  ),
}
