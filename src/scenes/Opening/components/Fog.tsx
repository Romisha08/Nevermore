import { useReducedMotion } from 'framer-motion'

import fog from '@assets/scenes/opening/fog.svg'

import { DRIFT_OVERSIZE, FOG_BANDS } from '../stormConfig'

export interface FogProps {
  className?: string
}

/**
 * Three fog bands at different heights, opacities and speeds (design §6.4).
 * With reduced motion the bands stay still.
 */
export function Fog({ className = '' }: FogProps) {
  const reduceMotion = useReducedMotion() ?? false

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {FOG_BANDS.map((band) => (
        <div
          key={band.duration}
          data-fog-band=""
          data-duration={band.duration}
          className="absolute"
          style={{ inset: DRIFT_OVERSIZE, opacity: band.opacity, transform: `translateY(${band.shift})` }}
        >
          <img
            src={fog}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`absolute inset-0 h-full w-full object-cover select-none ${reduceMotion ? '' : 'animate-fog-drift'}`}
            style={
              reduceMotion
                ? undefined
                : { animationDuration: `${String(band.duration)}s`, animationDelay: `-${String(band.duration / 2)}s` }
            }
          />
        </div>
      ))}
    </div>
  )
}
