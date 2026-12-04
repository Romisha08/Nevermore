import { useMemo } from 'react'

import { ATELIER_INK as I } from '../../content/palette'
import { brushGeometry } from '../../entrance/brushes'
import type { BrushShape, TipInk } from '../../entrance/brushes'

export interface BrushArtProps {
  shape: BrushShape
  length: number
  tip: TipInk
  seed: number
  /** Twitching bristles (full detail only). */
  twitch: boolean
}

/**
 * One living brush, drawn around its centre with the bristles pointing down. A smoky-violet
 * crooked handle that is only partly seen, rim-lit by a thin copper line, a copper ferrule, and
 * long split bristles in two groups that twitch on their own. Only the five Atelier colours.
 */
export function BrushArt({ shape, length, tip, seed, twitch }: BrushArtProps) {
  const g = useMemo(() => brushGeometry(shape, length, seed), [shape, length, seed])
  const tipInk = I[tip]
  return (
    <g data-atelier-brush-art={shape}>
      <path d={g.handle} fill="none" stroke={I.violet} strokeWidth={g.handleWidth} strokeLinecap="round" strokeLinejoin="round" />
      <path d={g.rim} fill="none" stroke={I.copper} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />
      <path d={g.ferrule} fill={I.copper} opacity={0.85} />
      <g transform={`translate(0 ${g.pivotY})`}>
        <path d={g.tuft} fill={I.violet} stroke={I.copper} strokeWidth={0.8} strokeOpacity={0.55} />
        <g className={twitch ? 'atelier-twitch-a' : undefined}>
          <path d={g.strandsA} fill={I.violet} stroke={I.copper} strokeWidth={0.7} strokeOpacity={0.7} />
          <path d={g.tipsA} fill={tipInk} />
        </g>
        <g className={twitch ? 'atelier-twitch-b' : undefined}>
          <path d={g.strandsB} fill={I.violet} stroke={I.copper} strokeWidth={0.7} strokeOpacity={0.7} />
          <path d={g.tipsB} fill={tipInk} />
        </g>
      </g>
    </g>
  )
}
