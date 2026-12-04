import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import castleDoorGlow from '@assets/scenes/opening/castle-door-glow.svg'
import castleWindows from '@assets/scenes/opening/castle-windows.svg'
import castle from '@assets/scenes/opening/castle.svg'
import cloudsBack from '@assets/scenes/opening/clouds-back.svg'
import cloudsFront from '@assets/scenes/opening/clouds-front.svg'
import hill from '@assets/scenes/opening/hill.svg'
import moon from '@assets/scenes/opening/moon.svg'
import sky from '@assets/scenes/opening/sky.svg'

import {
  APPROACH_DURATION_S,
  APPROACH_ORIGIN,
  approachScale,
  CLOUDS_BACK_DRIFT_S,
  CLOUDS_FRONT_DRIFT_S,
  DOOR_GLOW_DURATION_S,
  DRIFT_OVERSIZE,
  MOON_GLOW_DURATION_S,
  PORTRAIT_SKY_POSITION_CLASS,
  REDUCED_MOTION_DIM_OPACITY,
  STORM_SCENE_LABEL,
  WINDOW_FLICKER_DURATION_S,
} from '../stormConfig'
import type { StormLayer } from '../stormConfig'
import { useIsPortrait } from '../useIsPortrait'

export interface StormBackdropProps {
  /** The view drifts toward the castle (true from the `approach` beat onward) */
  approaching: boolean
  /** The castle doors are open (true from the `doors` beat onward) */
  doorsOpen: boolean
  /** Render end states with no transition, for example after Skip */
  instant?: boolean
  /** Lightning layer (design §6.1 layer 3), rendered behind the clouds */
  lightning?: ReactNode
  /** Fog layer (layer 10), rendered in front of the castle */
  fog?: ReactNode
  /** Rain layer (layer 11), rendered outside the scaled world */
  rain?: ReactNode
  /** Wisps and fireflies around the castle, behind the front clouds and fog */
  magicBack?: ReactNode
  /** Foreground wisps and near fireflies, in front of the fog */
  magicFront?: ReactNode
  className?: string
}

const fullBleed = 'absolute inset-0 h-full w-full object-cover select-none'

interface LayerProps {
  name: StormLayer
  approaching: boolean
  instant: boolean
  reduceMotion: boolean
  portrait: boolean
  children: ReactNode
}

/** One full-bleed layer that scales toward the doors during the approach. */
function Layer({ name, approaching, instant, reduceMotion, portrait, children }: LayerProps) {
  const scale = approaching && !reduceMotion ? approachScale(name, portrait) : 1
  return (
    <motion.div
      data-layer={name}
      className="absolute inset-0"
      style={{ transformOrigin: APPROACH_ORIGIN }}
      initial={false}
      animate={{ scale }}
      transition={instant ? { duration: 0 } : { duration: APPROACH_DURATION_S, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  )
}

/** A decorative layer image: hidden from screen readers (design §6.8). */
function LayerImage({ src, className = '', style }: { src: string; className?: string; style?: CSSProperties }) {
  return <img src={src} alt="" aria-hidden="true" draggable={false} className={`${fullBleed} ${className}`} style={style} />
}

/** A cloud layer, oversized so its slow drift never reveals an edge. */
function DriftingImage({ src, duration, reduceMotion }: { src: string; duration: number; reduceMotion: boolean }) {
  return (
    <div className="absolute" style={{ inset: DRIFT_OVERSIZE }}>
      <LayerImage
        src={src}
        className={`${PORTRAIT_SKY_POSITION_CLASS} ${reduceMotion ? '' : 'animate-fog-drift'}`}
        style={reduceMotion ? undefined : { animationDuration: `${String(duration)}s` }}
      />
    </div>
  )
}

/**
 * The storm scene artwork (design §6.1): a stack of full-bleed SVG layers on a
 * shared 1600×900 artboard. Story beats are passed in as booleans, so this
 * component holds no timing logic of its own.
 */
export function StormBackdrop({
  approaching,
  doorsOpen,
  instant = false,
  lightning,
  fog,
  rain,
  magicBack,
  magicFront,
  className = '',
}: StormBackdropProps) {
  const reduceMotion = useReducedMotion() ?? false
  const portrait = useIsPortrait()
  const layer = { approaching, instant, reduceMotion, portrait }

  return (
    <div className={`absolute inset-0 overflow-hidden bg-night-deep ${className}`}>
      <div role="img" aria-label={STORM_SCENE_LABEL} className="absolute inset-0">
        <Layer name="sky" {...layer}>
          <LayerImage src={sky} />
        </Layer>
        <Layer name="moon" {...layer}>
          <LayerImage
            src={moon}
            className={`${PORTRAIT_SKY_POSITION_CLASS} ${reduceMotion ? '' : 'animate-glow-pulse'}`}
            style={reduceMotion ? undefined : { animationDuration: `${String(MOON_GLOW_DURATION_S)}s` }}
          />
        </Layer>
        <Layer name="lightning" {...layer}>
          {lightning}
        </Layer>
        <Layer name="cloudsBack" {...layer}>
          <DriftingImage src={cloudsBack} duration={CLOUDS_BACK_DRIFT_S} reduceMotion={reduceMotion} />
        </Layer>
        <Layer name="hill" {...layer}>
          <LayerImage src={hill} />
        </Layer>
        <Layer name="castle" {...layer}>
          <LayerImage src={castle} />
        </Layer>
        <Layer name="windows" {...layer}>
          <LayerImage
            src={castleWindows}
            className={reduceMotion ? '' : 'animate-flicker'}
            style={reduceMotion ? undefined : { animationDuration: `${String(WINDOW_FLICKER_DURATION_S)}s` }}
          />
        </Layer>
        {doorsOpen && (
          <Layer name="doorGlow" {...layer}>
            <motion.img
              src={castleDoorGlow}
              alt=""
              aria-hidden="true"
              draggable={false}
              className={fullBleed}
              initial={instant ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={instant ? { duration: 0 } : { duration: DOOR_GLOW_DURATION_S, ease: 'easeOut' }}
            />
          </Layer>
        )}
        <Layer name="magicBack" {...layer}>
          {magicBack}
        </Layer>
        {reduceMotion && (
          // Reduced motion: no scaling; the scene brightens from 85% to 100% instead.
          <motion.div
            data-layer="reducedMotionDim"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-night-deep"
            initial={false}
            animate={{ opacity: approaching ? 0 : REDUCED_MOTION_DIM_OPACITY }}
            transition={instant ? { duration: 0 } : { duration: APPROACH_DURATION_S, ease: 'easeInOut' }}
          />
        )}
        <Layer name="cloudsFront" {...layer}>
          <DriftingImage src={cloudsFront} duration={CLOUDS_FRONT_DRIFT_S} reduceMotion={reduceMotion} />
        </Layer>
        <Layer name="fog" {...layer}>
          {fog}
        </Layer>
        <Layer name="magicFront" {...layer}>
          {magicFront}
        </Layer>
      </div>

      {rain}

      {/* Vignette (design §6.1 layer 12) */}
      <div
        aria-hidden="true"
        data-layer="vignette"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(13, 10, 26, 0) 55%, rgba(13, 10, 26, 0.7) 100%)' }}
      />
    </div>
  )
}
