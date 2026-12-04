import type { ReactNode } from 'react'

import { ATH_INK as I } from '../../content/palette'

export interface BookTheme {
  /** Leather of the boards. */
  cover: string
  /** The boards' darker edge, which shows their thickness. */
  edge: string
  /** Corner pieces, spine bands and the emblem's rim. */
  metal: string
  /** Left and right page colours. */
  pageL: string
  pageR: string
}

export interface BookBodyProps {
  theme: BookTheme
  /** What is printed or painted on the two pages (drawn in the 240×190 box). */
  pages: ReactNode
  /** The embossed symbol in the spine medallion. */
  emblem: ReactNode
  /** Pages lift a little (Broken Storybook done). */
  lifted?: boolean
}

const CORNER = 'M0 0 h18 l-6 6 h-6 v6 l-6 6 Z'

/**
 * A large open book seen from the front and a little above: thick leather
 * boards with metal corners, a visible block of page edges on each side, two
 * curving pages, and an embossed medallion on the spine. Decorative.
 */
export function BookBody({ theme, pages, emblem, lifted = false }: BookBodyProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 190" className="h-full w-full overflow-visible">
      {/* Soft shadow the book casts on its own light */}
      <ellipse cx="120" cy="178" rx="92" ry="9" fill={I.night} opacity="0.35" />
      {/* Boards, with their thickness along the bottom */}
      <path d="M120 54 C92 36 44 32 8 46 L14 160 C46 150 92 152 120 168 Z" fill={theme.edge} transform="translate(0 7)" />
      <path d="M120 54 C148 36 196 32 232 46 L226 160 C194 150 148 152 120 168 Z" fill={theme.edge} transform="translate(0 7)" />
      <path d="M120 54 C92 36 44 32 8 46 L14 160 C46 150 92 152 120 168 Z" fill={theme.cover} />
      <path d="M120 54 C148 36 196 32 232 46 L226 160 C194 150 148 152 120 168 Z" fill={theme.cover} />
      {/* Metal corners on the four outer corners */}
      <path d={CORNER} fill={theme.metal} transform="translate(8 46)" />
      <path d={CORNER} fill={theme.metal} transform="translate(232 46) scale(-1 1)" />
      <path d={CORNER} fill={theme.metal} transform="translate(14 160) scale(1 -1)" />
      <path d={CORNER} fill={theme.metal} transform="translate(226 160) scale(-1 -1)" />
      {/* The block of page edges: fine lines under each page */}
      {[0, 3, 6, 9].map((d) => (
        <g key={`edge-${String(d)}`} opacity={0.9 - d * 0.05}>
          <path d={`M120 ${String(160 - d)} C94 ${String(146 - d)} 50 ${String(144 - d)} 22 ${String(152 - d)}`} fill="none" stroke={I.paperDark} strokeWidth="2" />
          <path d={`M120 ${String(160 - d)} C146 ${String(146 - d)} 190 ${String(144 - d)} 218 ${String(152 - d)}`} fill="none" stroke={I.paperDark} strokeWidth="2" />
        </g>
      ))}
      {/* The two pages, curving down into the spine */}
      <g style={{ transform: lifted ? 'translateY(-8px)' : 'none', transition: 'transform 1.2s ease-out' }}>
        <path d="M120 50 C94 32 54 30 22 40 L26 146 C56 138 94 140 120 156 Z" fill={theme.pageL} />
        <path d="M120 50 C146 32 186 30 218 40 L214 146 C184 138 146 140 120 156 Z" fill={theme.pageR} />
        <path d="M120 50 C112 44 104 40 96 38 L100 144 C108 146 114 150 120 156 Z" fill={I.night} opacity="0.12" />
        <path d="M120 50 V156" stroke={theme.edge} strokeWidth="2" opacity="0.6" />
        {pages}
      </g>
      {/* Spine bands and the embossed medallion */}
      <path d="M112 160 Q120 172 128 160" fill="none" stroke={theme.metal} strokeWidth="3" />
      <circle cx="120" cy="170" r="13" fill={theme.cover} stroke={theme.metal} strokeWidth="3" />
      <g transform="translate(120 170)">{emblem}</g>
    </svg>
  )
}
