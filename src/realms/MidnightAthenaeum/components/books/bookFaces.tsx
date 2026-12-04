import type { CSSProperties, ReactNode } from 'react'

import { ATH_INK as I } from '../../content/palette'
import { Picture } from '../../content/pictures/Picture'
import type { BookTheme } from './BookBody'

// The three activity books' identities (visual direction update): what each
// one's pages show, its embossed emblem, and the small things rising from it.

export type BookId = 'letter-hunt' | 'words-come-alive' | 'broken-storybook'

export interface BookFace {
  theme: BookTheme
  /** The colour of its light. */
  light: string
  pages: ReactNode
  emblem: ReactNode
  /** Things rising from the open pages; `animate` sets them drifting. */
  rising: (animate: boolean) => ReactNode
}

// Only two of each book's rising things move, to stay inside the animation budget.
const drift = (animate: boolean, i: number, cls = 'animate-realm-bob'): { className?: string; style: CSSProperties } => ({
  className: animate && i < 2 ? cls : undefined,
  style: { '--bob': '-8px', animationDelay: `${String(-i * 1.3)}s` } as CSSProperties,
})

const letter = (ch: string, x: number, y: number, size: number, fill: string, opacity = 1) => (
  <text x={x} y={y} fontSize={size} fill={fill} opacity={opacity} textAnchor="middle" className="font-display" fontWeight="700">
    {ch}
  </text>
)

export const BOOK_FACES: Record<BookId, BookFace> = {
  // Warm ivory, antique gold and amber: embossed alphabet letters.
  'letter-hunt': {
    theme: { cover: I.gold, edge: I.wood, metal: I.amberLight, pageL: I.ivory, pageR: I.ivory },
    light: I.amberLight,
    pages: (
      <g>
        <rect x="36" y="50" width="64" height="76" rx="6" fill="none" stroke={I.gold} strokeWidth="2" />
        {letter('A', 68, 112, 58, I.gold)}
        {letter('a', 90, 122, 18, I.ember)}
        {['B', 'C', 'D', 'E', 'F', 'G'].map((ch, i) => letter(ch, 146 + (i % 3) * 24, 76 + Math.floor(i / 3) * 34, 22, i % 2 ? I.ember : I.gold, 0.85))}
        <path d="M140 132 h64" stroke={I.paperDark} strokeWidth="2" />
      </g>
    ),
    emblem: letter('A', 0, 6, 16, I.amberLight),
    rising: (animate) => (
      <g>
        {[
          ['A', 70, 14],
          ['B', 120, -6],
          ['C', 172, 16],
        ].map(([ch, x, y], i) => (
          <g key={String(ch)} {...drift(animate, i)}>
            <circle cx={Number(x)} cy={Number(y) - 8} r="16" fill={I.glow} opacity="0.35" />
            {letter(String(ch), Number(x), Number(y), 26, I.amberLight)}
          </g>
        ))}
      </g>
    ),
  },
  // Teal, turquoise and cool blue: glowing words and little things waking.
  'words-come-alive': {
    theme: { cover: I.teal, edge: I.tealDeep, metal: I.seaGlass, pageL: I.ghost, pageR: I.mistLight },
    light: I.sigil,
    pages: (
      <g>
        {letter('STAR', 70, 76, 20, I.teal)}
        {[92, 108, 124].map((y, i) => (
          <rect key={`wl-${String(y)}`} x={36 + i * 4} y={y} width={60 - i * 10} height="6" rx="3" fill={I.sigil} opacity="0.7" />
        ))}
        {letter('MOON', 170, 76, 20, I.teal)}
        {[92, 108, 124].map((y, i) => (
          <rect key={`wr-${String(y)}`} x={142} y={y} width={58 - i * 8} height="6" rx="3" fill={I.seaGlass} opacity="0.8" />
        ))}
      </g>
    ),
    emblem: <path d="M-6 6 C-6 -6 4 -8 7 -7 C4 -4 2 0 2 6 Z" fill={I.seaGlass} />,
    rising: (animate) => (
      <g>
        {[
          ['star', 62, -14],
          ['fish', 112, -34],
          ['moon', 164, -12],
        ].map(([name, x, y], i) => (
          <g key={String(name)} transform={`translate(${String(Number(x) - 16)} ${String(y)})`}>
            <g {...drift(animate, i, 'animate-realm-bob-slow')}>
              <circle cx="16" cy="16" r="22" fill={I.sigil} opacity="0.25" />
              <Picture name={String(name)} size={32} />
            </g>
          </g>
        ))}
        {letter('W', 90, 18, 14, I.sigil, 0.9)}
        {letter('o', 140, 10, 14, I.sigil, 0.9)}
      </g>
    ),
  },
  // Plum, violet and rose gold: painted story scenes and drifting page pieces.
  'broken-storybook': {
    theme: { cover: I.velvet, edge: I.plum, metal: I.roseGold, pageL: I.paper, pageR: I.paperMid },
    light: I.rose,
    pages: (
      <g>
        <rect x="34" y="50" width="70" height="64" rx="4" fill={I.mistLight} />
        <g transform="translate(46 60)">
          <Picture name="castle" size={46} />
        </g>
        <rect x="136" y="50" width="70" height="64" rx="4" fill={I.smoky} />
        <g transform="translate(150 62)">
          <Picture name="dragon" size={42} />
        </g>
        <path d="M38 126 h60 M140 126 h60 M38 136 h44 M140 136 h48" stroke={I.dustyRose} strokeWidth="2" />
      </g>
    ),
    emblem: <path d="M0 -8 L2.4 -2.4 L8 -2 L3.6 1.8 L5 8 L0 4.6 L-5 8 L-3.6 1.8 L-8 -2 L-2.4 -2.4 Z" fill={I.roseGold} />,
    rising: (animate) => (
      <g>
        {[
          [52, 4, -16],
          [118, -22, 8],
          [184, 2, 14],
        ].map(([x, y, r], i) => (
          <g key={`frag-${String(x)}`} transform={`translate(${String(x)} ${String(y)}) rotate(${String(r)})`}>
            <g {...drift(animate, i, 'animate-realm-page-flutter')}>
              <rect x="-16" y="-12" width="32" height="24" rx="2" fill={I.paper} opacity="0.92" />
              <path d="M-10 -4 h20 M-10 2 h20 M-10 8 h12" stroke={I.dustyRose} strokeWidth="1.6" />
            </g>
          </g>
        ))}
      </g>
    ),
  },
}
