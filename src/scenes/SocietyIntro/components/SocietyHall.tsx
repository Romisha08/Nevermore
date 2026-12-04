import { useReducedMotion } from 'framer-motion'

import { Rain } from '@/scenes/Opening/components/Rain'
import hallBack from '@assets/scenes/intro/hall-back.svg'
import hallCandles from '@assets/scenes/intro/hall-candles.svg'
import hallShelves from '@assets/scenes/intro/hall-shelves.svg'

import {
  CANDLE_FLICKER_S,
  DUST_MOTES,
  LIGHT_POOL_PULSE_S,
  LIGHT_POOLS,
  WINDOW_RAIN_AREA,
  WINDOW_RAIN_STREAKS,
} from '../hallConfig'
import { HALL_SCENE_LABEL } from '../introSequence'

import { FloatingLanterns } from './FloatingLanterns'

export interface SocietyHallProps {
  className?: string
}

const layerImage = 'absolute inset-0 h-full w-full select-none'
/** lantern-amber (#F4A832) */
const POOL_GRADIENT = 'radial-gradient(closest-side, rgba(244, 168, 50, 0.22), rgba(244, 168, 50, 0))'

/**
 * The candlelit Society Hall (design §7.1). The artboard box keeps the
 * 1600×900 ratio and covers the screen, so the window rain, light pools and
 * dust motes stay aligned with the SVG layers at any screen shape.
 */
export function SocietyHall({ className = '' }: SocietyHallProps) {
  const reduceMotion = useReducedMotion() ?? false

  return (
    <div className={`absolute inset-0 overflow-hidden bg-night-mid ${className}`}>
      <div
        role="img"
        aria-label={HALL_SCENE_LABEL}
        data-hall-artboard=""
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: 'max(100%, calc(100dvh * 16 / 9))', aspectRatio: '16 / 9' }}
      >
        {/* 1. Walls, arches and the window glass with the moon */}
        <img src={hallBack} alt="" aria-hidden="true" draggable={false} className={layerImage} />

        {/* 2. Rain behind the glass, clipped to the arched window */}
        <Rain count={WINDOW_RAIN_STREAKS} clip={WINDOW_RAIN_AREA} className="rounded-t-full" />

        {/* 3. Window frame, bookshelf, portraits, globe and telescope */}
        <img src={hallShelves} alt="" aria-hidden="true" draggable={false} className={layerImage} />

        {/* 4. Candles and wall lanterns */}
        <img
          src={hallCandles}
          alt=""
          aria-hidden="true"
          draggable={false}
          data-hall-candles=""
          className={`${layerImage} ${reduceMotion ? '' : 'animate-flicker'}`}
          style={reduceMotion ? undefined : { animationDuration: `${String(CANDLE_FLICKER_S)}s` }}
        />

        {/* 5. Warm light pools */}
        {LIGHT_POOLS.map((pool) => (
          <div
            key={`${pool.x}-${pool.y}`}
            aria-hidden="true"
            data-light-pool=""
            className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${reduceMotion ? '' : 'animate-glow-pulse'}`}
            style={{
              left: pool.x,
              top: pool.y,
              width: pool.size,
              aspectRatio: '1',
              background: POOL_GRADIENT,
              ...(reduceMotion ? {} : { animationDuration: `${String(LIGHT_POOL_PULSE_S)}s` }),
            }}
          />
        ))}

        {/* 6. Dust motes drifting through the candlelight */}
        {DUST_MOTES.map((mote, index) => (
          <div
            key={index}
            aria-hidden="true"
            data-dust-mote=""
            data-duration={mote.duration}
            className={`pointer-events-none absolute rounded-full bg-lantern-amber-light ${reduceMotion ? 'opacity-40' : 'animate-dust-float'}`}
            style={{
              left: `${String(mote.left)}%`,
              top: `${String(mote.top)}%`,
              width: mote.size,
              height: mote.size,
              ...(reduceMotion
                ? {}
                : { animationDuration: `${String(mote.duration)}s`, animationDelay: `${String(mote.delay)}s` }),
            }}
          />
        ))}
      </div>

      {/* 7. Magical lanterns floating in the room, in front of the walls and behind the conversation */}
      <FloatingLanterns />
    </div>
  )
}
