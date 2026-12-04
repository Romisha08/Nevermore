import { useRef } from 'react'
import type { CSSProperties } from 'react'

import { useLookAt } from '@core/realm/hooks/useLookAt'
import type { CharacterPose, CharacterProps } from '@core/realm/types'
import type { Expression } from '@ui/ExpressionRig'

import { TOBIAS_AT } from '../content/layout'
import { HEARTH_INK as I } from '../content/palette'
import { VillagerFigure } from './VillagerFigure'

const FACE: Record<CharacterPose, Expression> = { idle: 'calm', think: 'worried', point: 'calm', happy: 'happy', celebrate: 'excited' }

/**
 * Tobias, the calm lamplighter who hosts the activities (design §7.6, provisional name): a soft
 * grey coat and a long lantern pole. His face comes from the shared ExpressionRig; the lantern on
 * his pole lifts to point at hint step 3. Decorative: the shell's button carries his name.
 */
export function Tobias({ pose, look, still, detail }: CharacterProps) {
  const ref = useRef<SVGSVGElement>(null)
  useLookAt(ref, TOBIAS_AT, look)
  const pointing = pose === 'point'
  const bob = !still && pose === 'idle' && detail === 'full'
  return (
    <svg ref={ref} aria-hidden="true" data-character="tobias" data-pose={pose} viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      <g className={bob ? 'animate-realm-bob-slow' : ''} style={{ '--bob': '-2px' } as CSSProperties}>
        <VillagerFigure id="tobias" x={96} y={196} scale={1.05} expression={FACE[pose]} still={still} />
        {/* The long lantern pole, lifted to point at hint step 3 */}
        <g data-part="pole" data-pointing={String(pointing)} style={{ transformBox: 'view-box', transformOrigin: '128px 150px', transform: `rotate(${pointing ? -28 : 0}deg)`, transition: still ? 'none' : 'transform 0.4s ease-in-out' }}>
          <path d="M128 196 V30" stroke={I.ink} strokeWidth="5" strokeLinecap="round" />
          <path d="M128 30 Q140 24 146 34" fill="none" stroke={I.ink} strokeWidth="3" />
          <circle cx="146" cy="46" r="14" fill={I.glow} opacity="0.4" />
          <rect x="139" y="36" width="14" height="18" rx="5" fill={I.amberLight} stroke={I.ink} strokeWidth="2" />
        </g>
      </g>
    </svg>
  )
}
