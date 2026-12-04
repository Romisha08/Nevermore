import type { ReactNode } from 'react'

import type { DetailLevel } from '@core/realm/types'

import { spinClass } from './spinClass'
import type { ExtrusionSpin } from './spinClass'

export interface ExtrusionProps {
  /** The face, usually an SVG gear, coin or clock face. Repeated for each slice. */
  face: ReactNode
  size: number
  /** Total thickness in px. */
  depth: number
  /** 2 to 4 slices (design §2.2). */
  slices?: 2 | 3 | 4
  /** hub: one slow turn per 70 s; run: a repaired machine, one turn per 8 s. */
  spin?: ExtrusionSpin
  detail: DetailLevel
  still: boolean
  className?: string
}

/**
 * An extruded disc (gear, coin, clock face): the same face stacked along Z,
 * each back slice dimmer, so it reads as thick metal (design §2.2). Flat in
 * lite. Decorative unless wrapped in a labelled control.
 */
export function Extrusion({ face, size, depth, slices = 3, spin = 'none', detail, still, className = '' }: ExtrusionProps) {
  const count = detail === 'lite' ? 1 : slices
  const step = count > 1 ? depth / (count - 1) : 0
  return (
    <div data-extrusion={detail === 'lite' ? 'flat' : '3d'} className={`relative ${className}`} style={{ width: size, height: size }}>
      <div
        className={`relative h-full w-full ${spinClass(spin, detail, still)}`}
        style={detail === 'lite' ? undefined : { transformStyle: 'preserve-3d', transform: 'rotateX(18deg)' }}
      >
        {Array.from({ length: count }, (_, i) => {
          const back = count - 1 - i
          return (
            <div
              key={`slice-${String(i)}`}
              className="absolute inset-0"
              style={{ transform: count > 1 ? `translateZ(${String(-back * step)}px)` : undefined, opacity: back === 0 ? 1 : 0.55 - back * 0.08 }}
            >
              {face}
            </div>
          )
        })}
      </div>
    </div>
  )
}
