import type { ReactElement } from 'react'

import { ATH_INK as I } from '../palette'

// Friendly animals for words and story pages, on a 64×64 box. Soft round
// shapes, open eyes and small smiles; nothing sharp or frightening.

const eye = (x: number, y: number, r = 2.4) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={I.ink} />
    <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill={I.ghost} />
  </g>
)
const smile = (x: number, y: number, w = 5) => <path d={`M${String(x - w)} ${String(y)} q${String(w)} ${String(w * 0.7)} ${String(w * 2)} 0`} fill="none" stroke={I.ink} strokeWidth="1.6" strokeLinecap="round" />

export const CREATURES: Record<string, () => ReactElement> = {
  cat: () => (
    <g>
      <path d="M18 54 C14 38 20 30 32 30 C44 30 50 38 46 54 Z" fill={I.smoky} />
      <path d="M46 50 C56 48 58 38 52 34" fill="none" stroke={I.smoky} strokeWidth="5" strokeLinecap="round" />
      <path d="M18 24 L20 8 L30 18 Z M46 24 L44 8 L34 18 Z" fill={I.smoky} />
      <circle cx="32" cy="24" r="14" fill={I.smoky} />
      <path d="M21 22 L22 12 L27 18 Z M43 22 L42 12 L37 18 Z" fill={I.dustyRose} />
      {eye(26, 23)}
      {eye(38, 23)}
      <path d="M30 28 h4 l-2 2 z" fill={I.dustyRose} />
      {smile(30, 31, 2)}
    </g>
  ),
  dog: () => (
    <g>
      <ellipse cx="32" cy="46" rx="16" ry="12" fill={I.woodLight} />
      <circle cx="32" cy="26" r="14" fill={I.honey} />
      <ellipse cx="18" cy="26" rx="5" ry="10" fill={I.woodLight} />
      <ellipse cx="46" cy="26" rx="5" ry="10" fill={I.woodLight} />
      <ellipse cx="32" cy="31" rx="7" ry="5" fill={I.paperMid} />
      {eye(26, 23)}
      {eye(38, 23)}
      <ellipse cx="32" cy="29" rx="2.6" ry="2" fill={I.ink} />
      {smile(30, 33, 2)}
    </g>
  ),
  pig: () => (
    <g>
      <ellipse cx="32" cy="40" rx="20" ry="15" fill={I.rose} />
      <path d="M16 24 l4 -10 l6 8 z M48 24 l-4 -10 l-6 8 z" fill={I.dustyRose} />
      <circle cx="32" cy="32" r="15" fill={I.rose} />
      <ellipse cx="32" cy="36" rx="7" ry="5" fill={I.dustyRose} />
      <circle cx="29.5" cy="36" r="1.4" fill={I.burgundy} />
      <circle cx="34.5" cy="36" r="1.4" fill={I.burgundy} />
      {eye(25, 28)}
      {eye(39, 28)}
    </g>
  ),
  tiger: () => (
    <g>
      <circle cx="20" cy="16" r="6" fill={I.amber} />
      <circle cx="44" cy="16" r="6" fill={I.amber} />
      <circle cx="32" cy="32" r="20" fill={I.amber} />
      <ellipse cx="32" cy="40" rx="10" ry="7" fill={I.paper} />
      <path d="M32 12 v8 M22 16 l3 7 M42 16 l-3 7 M12 30 h8 M44 30 h8 M14 38 h7 M43 38 h7" stroke={I.woodDark} strokeWidth="2.6" strokeLinecap="round" />
      {eye(25, 30)}
      {eye(39, 30)}
      <path d="M30 37 h4 l-2 2 z" fill={I.woodDark} />
      {smile(30, 41, 2)}
    </g>
  ),
  duck: () => (
    <g>
      <ellipse cx="32" cy="44" rx="20" ry="12" fill={I.amberLight} />
      <path d="M44 40 q10 -6 12 2 q-6 2 -12 4 z" fill={I.amber} />
      <circle cx="24" cy="24" r="11" fill={I.amberLight} />
      <path d="M10 25 q4 -5 8 -1 q-4 4 -8 1 z" fill={I.copper} />
      {eye(22, 21)}
      <path d="M24 42 q8 6 16 0" fill="none" stroke={I.amber} strokeWidth="2" />
    </g>
  ),
  fish: () => (
    <g>
      <path d="M48 32 L60 20 V44 Z" fill={I.copper} />
      <ellipse cx="30" cy="32" rx="22" ry="14" fill={I.amber} />
      <path d="M24 20 q6 12 0 24 M34 19 q6 13 0 26" fill="none" stroke={I.copper} strokeWidth="2" opacity="0.7" />
      {eye(16, 29, 2.8)}
      {smile(12, 36, 2)}
    </g>
  ),
  frog: () => (
    <g>
      <ellipse cx="32" cy="42" rx="22" ry="14" fill={I.moss} />
      <circle cx="21" cy="22" r="8" fill={I.moss} />
      <circle cx="43" cy="22" r="8" fill={I.moss} />
      <circle cx="21" cy="22" r="5" fill={I.ghost} />
      <circle cx="43" cy="22" r="5" fill={I.ghost} />
      {eye(21, 22, 2.6)}
      {eye(43, 22, 2.6)}
      <ellipse cx="32" cy="46" rx="12" ry="6" fill={I.mossLight} />
      <path d="M22 36 q10 7 20 0" fill="none" stroke={I.ink} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  swan: () => (
    <g>
      <path d="M10 46 C10 36 22 32 36 36 C48 38 56 42 56 46 C46 56 18 56 10 46 Z" fill={I.ghost} />
      <path d="M20 40 C14 28 16 12 26 12 C32 12 32 20 28 24 C24 28 26 34 30 38" fill="none" stroke={I.ghost} strokeWidth="6" strokeLinecap="round" />
      <path d="M26 13 l-8 2 l7 3 z" fill={I.amber} />
      {eye(26, 15, 1.8)}
      <path d="M34 44 q10 -6 18 0" fill="none" stroke={I.moon} strokeWidth="2" />
    </g>
  ),
  horse: () => (
    <g>
      <path d="M22 58 V40 C22 30 28 26 34 26 L40 10 L48 18 L50 34 C52 44 46 52 42 58 Z" fill={I.woodLight} />
      <path d="M40 10 C34 12 32 20 34 26 C30 22 28 16 32 10 Z" fill={I.woodDark} />
      <ellipse cx="47" cy="34" rx="5" ry="6" fill={I.wood} />
      {eye(43, 22)}
      <circle cx="47" cy="36" r="1.2" fill={I.ink} />
    </g>
  ),
  sheep: () => (
    <g>
      {[14, 24, 34, 44, 50, 18, 30, 42].map((x, i) => (
        <circle key={`wool-${String(i)}`} cx={x} cy={i < 5 ? 38 : 46} r="9" fill={I.ghost} />
      ))}
      <path d="M22 50 v8 M42 50 v8" stroke={I.ink} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="18" cy="28" rx="8" ry="9" fill={I.smoky} />
      <circle cx="12" cy="22" r="3" fill={I.ghost} />
      <circle cx="18" cy="19" r="3" fill={I.ghost} />
      {eye(15, 27, 1.8)}
      {eye(21, 27, 1.8)}
    </g>
  ),
  mouse: () => (
    <g>
      <path d="M48 46 C58 46 60 54 52 56" fill="none" stroke={I.dustyRose} strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="34" cy="44" rx="16" ry="12" fill={I.moon} />
      <circle cx="18" cy="22" r="8" fill={I.moon} />
      <circle cx="34" cy="22" r="8" fill={I.moon} />
      <circle cx="18" cy="22" r="4.5" fill={I.dustyRose} />
      <circle cx="34" cy="22" r="4.5" fill={I.dustyRose} />
      <circle cx="26" cy="34" r="11" fill={I.moon} />
      {eye(22, 33, 2)}
      {eye(30, 33, 2)}
      <circle cx="26" cy="39" r="1.8" fill={I.dustyRose} />
    </g>
  ),
  snail: () => (
    <g>
      <path d="M6 52 C6 46 12 44 20 44 H52 C56 44 58 48 56 52 Z" fill={I.mossLight} />
      <circle cx="34" cy="34" r="16" fill={I.honey} />
      <path d="M34 34 m-10 0 a10 10 0 1 1 10 10 a6 6 0 1 1 -6 -6" fill="none" stroke={I.woodLight} strokeWidth="2.4" />
      <path d="M12 44 L8 30 M18 44 L18 30" stroke={I.mossLight} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="8" cy="29" r="2.6" fill={I.ink} />
      <circle cx="18" cy="29" r="2.6" fill={I.ink} />
    </g>
  ),
  chick: () => (
    <g>
      <ellipse cx="32" cy="40" rx="16" ry="15" fill={I.amberLight} />
      <circle cx="32" cy="24" r="11" fill={I.amberLight} />
      <path d="M30 26 l4 0 l-2 4 z" fill={I.amber} />
      {eye(28, 22, 1.8)}
      {eye(36, 22, 1.8)}
      <path d="M18 40 q-6 -6 -2 -10 M46 40 q6 -6 2 -10" fill="none" stroke={I.amber} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  caterpillar: () => (
    <g>
      <path d="M4 54 H60" stroke={I.moss} strokeWidth="3" />
      {[14, 24, 34, 44].map((x) => (
        <circle key={`seg-${String(x)}`} cx={x} cy="44" r="8" fill={x % 20 === 4 ? I.mossLight : I.moss} />
      ))}
      <circle cx="52" cy="38" r="9" fill={I.mossLight} />
      {eye(55, 36, 1.8)}
      <path d="M50 30 l-2 -8 M56 30 l2 -8" stroke={I.moss} strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  butterfly: () => (
    <g>
      <path d="M32 32 C20 12 6 16 10 30 C12 38 24 38 32 32 Z M32 32 C44 12 58 16 54 30 C52 38 40 38 32 32 Z" fill={I.violetLight} />
      <path d="M32 34 C22 40 14 50 22 54 C28 56 32 46 32 34 Z M32 34 C42 40 50 50 42 54 C36 56 32 46 32 34 Z" fill={I.rose} />
      <circle cx="18" cy="26" r="4" fill={I.amberLight} />
      <circle cx="46" cy="26" r="4" fill={I.amberLight} />
      <ellipse cx="32" cy="34" rx="3" ry="14" fill={I.plum} />
      <path d="M31 22 l-4 -10 M33 22 l4 -10" stroke={I.plum} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  dragon: () => (
    <g>
      <path d="M44 46 C56 46 60 36 54 30" fill="none" stroke={I.moss} strokeWidth="5" strokeLinecap="round" />
      <path d="M20 30 C10 18 6 28 10 36 Z M40 26 C52 12 58 22 52 32 Z" fill={I.mossLight} />
      <ellipse cx="30" cy="44" rx="16" ry="12" fill={I.moss} />
      <ellipse cx="30" cy="48" rx="10" ry="6" fill={I.amberLight} />
      <circle cx="30" cy="24" r="12" fill={I.moss} />
      <path d="M22 14 l2 -6 l4 5 M38 14 l-2 -6 l-4 5" fill={I.amberLight} />
      {eye(25, 23)}
      {eye(35, 23)}
      {smile(28, 29, 2)}
    </g>
  ),
}
