import type { ReactElement } from 'react'

import { ATH_INK as I } from '../palette'

// Sky, garden and growing things for words and story pages, on a 64×64 box.

const face = (x: number, y: number) => (
  <g>
    <circle cx={x - 4} cy={y} r="1.6" fill={I.ink} />
    <circle cx={x + 4} cy={y} r="1.6" fill={I.ink} />
    <path d={`M${String(x - 3)} ${String(y + 4)} q3 2.5 6 0`} fill="none" stroke={I.ink} strokeWidth="1.4" strokeLinecap="round" />
  </g>
)
const cloudPath = 'M14 40 C6 40 6 28 16 28 C16 18 30 16 34 24 C38 18 50 20 50 30 C58 30 58 40 50 40 Z'

export const NATURE: Record<string, () => ReactElement> = {
  sun: () => (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={`ray-${String(i)}`} d="M32 6 v8" stroke={I.amber} strokeWidth="3" strokeLinecap="round" transform={`rotate(${String(i * 45)} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="14" fill={I.amberLight} />
      {face(32, 31)}
    </g>
  ),
  moon: () => (
    <g>
      <path d="M40 8 C24 10 16 22 18 36 C20 50 34 58 48 54 C36 50 30 40 32 28 C34 18 38 12 40 8 Z" fill={I.paperMid} />
      <circle cx="26" cy="40" r="2.4" fill={I.paperDark} />
      <circle cx="24" cy="28" r="1.6" fill={I.paperDark} />
    </g>
  ),
  star: () => (
    <g>
      <path d="M32 6 L39 24 L58 25 L43 37 L48 56 L32 45 L16 56 L21 37 L6 25 L25 24 Z" fill={I.amberLight} stroke={I.amber} strokeWidth="2" strokeLinejoin="round" />
      {face(32, 32)}
    </g>
  ),
  cloud: () => (
    <g>
      <path d={cloudPath} transform="translate(0 4)" fill={I.moon} />
      <path d="M18 36 q14 6 28 0" fill="none" stroke={I.ghost} strokeWidth="2" opacity="0.7" />
    </g>
  ),
  rain: () => (
    <g>
      <path d={cloudPath} transform="translate(0 -8)" fill={I.mist} />
      {[18, 28, 38, 48, 23, 43].map((x, i) => (
        <path key={`drop-${String(i)}`} d={`M${String(x)} ${String(i < 4 ? 40 : 50)} q-2 5 0 6 q2 -1 0 -6`} fill={I.mistLight} stroke={I.mistLight} strokeWidth="1.6" />
      ))}
    </g>
  ),
  puddle: () => (
    <g>
      <ellipse cx="32" cy="46" rx="26" ry="9" fill={I.mist} />
      <ellipse cx="32" cy="45" rx="18" ry="5" fill={I.mistLight} opacity="0.6" />
      <ellipse cx="22" cy="44" rx="5" ry="1.6" fill={I.ghost} opacity="0.8" />
    </g>
  ),
  rainbow: () => (
    <g>
      {[I.ember, I.amber, I.amberLight, I.mossLight, I.mist, I.violetLight].map((c, i) => (
        <path key={c} d={`M${String(6 + i * 4)} 50 A${String(26 - i * 4)} ${String(26 - i * 4)} 0 0 1 ${String(58 - i * 4)} 50`} fill="none" stroke={c} strokeWidth="4" />
      ))}
      <ellipse cx="10" cy="50" rx="8" ry="4" fill={I.ghost} />
      <ellipse cx="54" cy="50" rx="8" ry="4" fill={I.ghost} />
    </g>
  ),
  snow: () => (
    <g>
      {[
        [16, 16],
        [40, 12],
        [28, 32],
        [50, 34],
        [14, 44],
        [36, 52],
      ].map(([x, y]) => (
        <g key={`flake-${String(x)}`} stroke={I.ghost} strokeWidth="2" strokeLinecap="round">
          <path d={`M${String(x - 5)} ${String(y)} h10 M${String(x)} ${String(y - 5)} v10 M${String(x - 3.5)} ${String(y - 3.5)} l7 7 M${String(x + 3.5)} ${String(y - 3.5)} l-7 7`} />
        </g>
      ))}
    </g>
  ),
  snowball: () => (
    <g>
      <path d="M4 56 H60" stroke={I.ghost} strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="38" r="16" fill={I.ghost} />
      <path d="M22 30 q6 -6 14 -4" fill="none" stroke={I.moon} strokeWidth="2" />
      <path d="M50 48 q6 2 8 6" fill="none" stroke={I.moon} strokeWidth="2" strokeDasharray="2 3" />
    </g>
  ),
  snowman: () => (
    <g>
      <circle cx="32" cy="46" r="14" fill={I.ghost} />
      <circle cx="32" cy="22" r="10" fill={I.ghost} />
      <rect x="24" y="6" width="16" height="6" rx="1" fill={I.plum} />
      <rect x="20" y="11" width="24" height="3" rx="1.5" fill={I.plum} />
      <path d="M22 30 h20" stroke={I.ember} strokeWidth="4" strokeLinecap="round" />
      {face(32, 20)}
      <path d="M32 23 l6 2 l-6 1 z" fill={I.amber} />
      <circle cx="32" cy="42" r="1.8" fill={I.ink} />
      <circle cx="32" cy="50" r="1.8" fill={I.ink} />
    </g>
  ),
  tree: () => (
    <g>
      <path d="M28 60 V38 h8 v22 Z" fill={I.woodLight} />
      <circle cx="32" cy="26" r="18" fill={I.moss} />
      <circle cx="20" cy="32" r="10" fill={I.moss} />
      <circle cx="44" cy="32" r="10" fill={I.moss} />
      <circle cx="26" cy="20" r="6" fill={I.mossLight} opacity="0.7" />
    </g>
  ),
  apple: () => (
    <g>
      <path d="M32 18 C20 10 8 20 12 36 C16 52 26 56 32 52 C38 56 48 52 52 36 C56 20 44 10 32 18 Z" fill={I.ember} />
      <path d="M32 18 q-1 -8 3 -12" fill="none" stroke={I.woodLight} strokeWidth="3" strokeLinecap="round" />
      <path d="M35 10 q8 -6 12 0 q-6 4 -12 0 z" fill={I.mossLight} />
      <ellipse cx="22" cy="28" rx="3" ry="6" fill={I.rose} opacity="0.7" />
    </g>
  ),
  flower: () => (
    <g>
      <path d="M32 34 V60" stroke={I.moss} strokeWidth="3" />
      <path d="M32 50 q-10 -8 -14 -2 q6 6 14 2" fill={I.mossLight} />
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse key={`petal-${String(i)}`} cx="32" cy="14" rx="6" ry="10" fill={I.rose} transform={`rotate(${String(i * 60)} 32 24)`} />
      ))}
      <circle cx="32" cy="24" r="6" fill={I.amberLight} />
    </g>
  ),
  seed: () => (
    <g>
      <path d="M2 44 H62 V62 H2 Z" fill={I.wood} />
      <path d="M2 44 q30 -4 60 0" fill="none" stroke={I.woodLight} strokeWidth="2" />
      <ellipse cx="32" cy="52" rx="5" ry="3.4" fill={I.honey} />
    </g>
  ),
  sprout: () => (
    <g>
      <path d="M2 44 H62 V62 H2 Z" fill={I.wood} />
      <path d="M32 46 V26" stroke={I.moss} strokeWidth="3" />
      <path d="M32 32 q-14 -2 -14 -12 q12 0 14 12 z M32 28 q12 -2 14 -12 q-14 0 -14 12 z" fill={I.mossLight} />
    </g>
  ),
  carrot: () => (
    <g>
      <path d="M26 20 L38 20 L33 58 Q32 60 31 58 Z" fill={I.amber} />
      <path d="M29 30 h5 M30 40 h4" stroke={I.copper} strokeWidth="1.6" />
      <path d="M32 20 q-8 -10 -10 -14 M32 20 v-14 M32 20 q8 -10 10 -14" stroke={I.moss} strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  pond: () => (
    <g>
      <ellipse cx="32" cy="44" rx="30" ry="13" fill={I.teal} />
      <ellipse cx="32" cy="43" rx="24" ry="8" fill={I.mist} opacity="0.6" />
      <path d="M44 40 a6 3 0 1 0 8 2 l-4 -1 z" fill={I.moss} />
    </g>
  ),
  nest: () => (
    <g>
      <path d="M8 40 C8 56 56 56 56 40 Z" fill={I.woodLight} />
      <path d="M8 40 C16 46 48 46 56 40 M12 46 C22 50 42 50 52 46" fill="none" stroke={I.wood} strokeWidth="2" />
    </g>
  ),
  egg: () => (
    <g>
      <path d="M8 46 C8 58 56 58 56 46 Z" fill={I.woodLight} />
      <ellipse cx="32" cy="34" rx="12" ry="15" fill={I.paper} />
      <circle cx="27" cy="30" r="2" fill={I.mossLight} />
      <circle cx="36" cy="38" r="2.4" fill={I.mossLight} />
      <circle cx="35" cy="26" r="1.6" fill={I.mossLight} />
    </g>
  ),
  eggCrack: () => (
    <g>
      <path d="M8 46 C8 58 56 58 56 46 Z" fill={I.woodLight} />
      <ellipse cx="32" cy="34" rx="12" ry="15" fill={I.paper} />
      <path d="M20 32 l5 -4 l4 5 l4 -6 l4 5 l5 -3" fill="none" stroke={I.wood} strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 18 l-4 -4 M50 18 l4 -4 M32 12 v-6" stroke={I.amberLight} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  cocoon: () => (
    <g>
      <path d="M8 10 H56" stroke={I.woodLight} strokeWidth="4" strokeLinecap="round" />
      <path d="M32 10 v4" stroke={I.paperDark} strokeWidth="2" />
      <ellipse cx="32" cy="34" rx="10" ry="20" fill={I.paperDark} />
      <path d="M23 26 q9 4 18 0 M22 36 q10 4 20 0 M24 46 q8 3 16 0" fill="none" stroke={I.honey} strokeWidth="1.6" />
    </g>
  ),
  garden: () => (
    <g>
      <path d="M2 46 H62 V62 H2 Z" fill={I.moss} />
      {[12, 26, 40, 52].map((x, i) => (
        <g key={`bloom-${String(x)}`}>
          <path d={`M${String(x)} 46 V${String(32 - (i % 2) * 6)}`} stroke={I.mossLight} strokeWidth="2" />
          <circle cx={x} cy={30 - (i % 2) * 6} r="5" fill={i % 2 ? I.rose : I.amberLight} />
        </g>
      ))}
      <path d="M2 40 h60" stroke={I.woodLight} strokeWidth="2" strokeDasharray="1 5" />
    </g>
  ),
}
