import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'

import { GATHER_FIREFLIES, GATHER_MS, GATHER_WISPS } from '../magicConfig'
import { seededRandom } from '../seededRandom'

import { FireflySprite } from './FireflySprite'

export interface LanternGatheringProps {
  /** The lantern's centre, in px from the scene's top-left corner */
  x: number
  y: number
  /** Called once the effect has finished (after GATHER_MS) */
  onDone: () => void
}

interface GatherDot {
  fromX: number
  fromY: number
  toX: number
  toY: number
  size: number
  delay: number
}

/** Fixed layout: fireflies drift in from 140–200 px away and circle 46–70 px from the lantern. */
const DOTS: readonly GatherDot[] = (() => {
  const random = seededRandom(0x6a7e)
  return Array.from({ length: GATHER_FIREFLIES }, (_, i) => {
    const angle = ((i / GATHER_FIREFLIES) * 360 + random() * 24) * (Math.PI / 180)
    const from = 140 + random() * 60
    const to = 46 + random() * 24
    return {
      fromX: Math.cos(angle) * from,
      fromY: Math.sin(angle) * from,
      toX: Math.cos(angle) * to,
      toY: Math.sin(angle) * to,
      size: Math.round(9 + random() * 6),
      delay: random() * 0.3,
    }
  })
})()

/** Same soft violet halo as the ambient fireflies */
const GLOW =
  'radial-gradient(circle, rgba(196, 168, 255, 0.7) 0, rgba(155, 109, 255, 0.36) 22%, rgba(155, 109, 255, 0.12) 46%, rgba(155, 109, 255, 0) 70%)'
/** A small comet: a fading lavender tail behind a pale head (the head leads the circling motion). */
const COMET = 'linear-gradient(to right, rgba(155, 109, 255, 0), rgba(196, 168, 255, 0.55) 60%, rgba(238, 240, 248, 0.95))'
const SWIRL_RADII = [58, 72, 64]

/**
 * When the lantern is tapped, nearby fireflies gently gather around it and a
 * few wisps swirl once, then everything fades. It runs alongside the opening
 * and never delays it. It is drawn behind the lantern and is purely decorative.
 * Reduced motion: the fireflies and wisps appear, still, around the lantern.
 */
export function LanternGathering({ x, y, onDone }: LanternGatheringProps) {
  const reduceMotion = useReducedMotion() ?? false
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    const timer = setTimeout(() => {
      onDoneRef.current()
    }, GATHER_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      data-lantern-gathering=""
      className="pointer-events-none absolute z-[5] h-0 w-0"
      style={{ left: x, top: y }}
    >
      {DOTS.map((dot, i) => (
        <div
          key={`f${String(i)}`}
          data-gather-firefly=""
          className={`absolute ${reduceMotion ? 'opacity-75' : 'animate-firefly-gather'}`}
          style={
            reduceMotion
              ? { transform: `translate(${String(dot.toX)}px, ${String(dot.toY)}px)` }
              : ({
                  '--gx-from': `${String(dot.fromX)}px`,
                  '--gy-from': `${String(dot.fromY)}px`,
                  '--gx-to': `${String(dot.toX)}px`,
                  '--gy-to': `${String(dot.toY)}px`,
                  animationDelay: `${String(dot.delay)}s`,
                } as CSSProperties)
          }
        >
          <div className="relative">
            <div
              className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ width: dot.size * 3.4, height: dot.size * 3.4, background: GLOW }}
            />
            <FireflySprite size={Math.round(dot.size * 1.1)} variant={i} sparkles={i % 4 === 0} reduceMotion={reduceMotion} />
          </div>
        </div>
      ))}
      {SWIRL_RADII.slice(0, GATHER_WISPS).map((radius, i) => (
        <div
          key={`w${String(i)}`}
          data-gather-wisp=""
          className={`absolute ${reduceMotion ? 'opacity-60' : 'animate-wisp-swirl'}`}
          style={
            reduceMotion
              ? { transform: `rotate(${String(i * 120)}deg)` }
              : ({ '--swirl-from': `${String(i * 120)}deg`, animationDelay: `${String(0.15 + i * 0.2)}s` } as CSSProperties)
          }
        >
          {/* Rotated a quarter turn so the comet's tail trails behind it along the circle */}
          <div
            className="absolute rounded-full"
            style={{
              width: 38,
              height: 5,
              left: radius,
              top: -19,
              background: COMET,
              transform: 'rotate(90deg)',
              transformOrigin: '0 50%',
            }}
          />
        </div>
      ))}
    </div>
  )
}
