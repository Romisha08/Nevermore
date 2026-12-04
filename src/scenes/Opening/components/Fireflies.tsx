import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'

import { FIREFLIES, fireflySize } from '../magicConfig'
import type { Firefly, MagicLayer } from '../magicConfig'

import { FireflySprite } from './FireflySprite'

export interface FirefliesProps {
  /** `back`: around the trees and grounds, behind the fog. `front`: a few near ones in the foreground. */
  layer: MagicLayer
}

/** A soft violet halo with a lavender heart (moon-purple-light → moon-purple → transparent). */
const HALO =
  'radial-gradient(circle, rgba(196, 168, 255, 0.7) 0, rgba(155, 109, 255, 0.36) 22%, rgba(155, 109, 255, 0.12) 46%, rgba(155, 109, 255, 0) 70%)'
/** The halo is the dominant feature: about three times the insect's span (about 27–58 px). */
const HALO_SCALE = 3.4
/** The insect is small and delicate (about 9–20 px), a hint inside the glow. */
const BODY_SCALE = 1.1
/** The abdomen sits this share of the body size below the firefly's centre. */
const ABDOMEN_OFFSET = 0.05

function FireflyDot({ firefly, index, reduceMotion }: { firefly: Firefly; index: number; reduceMotion: boolean }) {
  const size = fireflySize(firefly.depth)
  const bodySize = Math.round(size * BODY_SCALE)
  const { cluster } = firefly

  // Reduced motion: cluster members rest apart at their own offsets, so none overlap.
  const clusterStyle: CSSProperties | undefined = cluster
    ? reduceMotion
      ? { transform: `translate(${String(cluster.dx)}px, ${String(cluster.dy)}px)` }
      : ({
          '--ff-cx': `${String(cluster.dx)}px`,
          '--ff-cy': `${String(cluster.dy)}px`,
          animationDuration: `${String(cluster.periodS)}s`,
          animationDelay: `${String(cluster.delay)}s`,
        } as CSSProperties)
    : undefined

  return (
    <div
      data-firefly=""
      data-depth={firefly.depth}
      className="absolute"
      style={{ left: `${String(firefly.x)}%`, top: `${String(firefly.y)}%`, opacity: 0.45 + 0.5 * firefly.depth }}
    >
      <div
        data-firefly-cluster={cluster ? '' : undefined}
        className={cluster && !reduceMotion ? 'animate-firefly-cluster' : ''}
        style={clusterStyle}
      >
        <div
          className={reduceMotion ? '' : `animate-firefly-drift-${firefly.drift}`}
          style={
            reduceMotion
              ? undefined
              : ({
                  '--ff-amp': 0.6 + 0.8 * firefly.depth,
                  animationDuration: `${String(firefly.driftS)}s`,
                  animationDelay: `${String(firefly.delay)}s`,
                } as CSSProperties)
          }
        >
          {/* A zero-size anchor at the firefly's point; the halo and the insect are centred on it. */}
          <div className="relative">
            {/* The soft bioluminescent halo, centred on the abdomen. It pulses (same timing as before). */}
            <div
              data-firefly-glow=""
              className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full ${reduceMotion ? 'opacity-70' : 'animate-firefly-pulse'}`}
              style={{
                width: size * HALO_SCALE,
                height: size * HALO_SCALE,
                marginTop: bodySize * ABDOMEN_OFFSET,
                background: HALO,
                ...(reduceMotion
                  ? {}
                  : { animationDuration: `${String(firefly.pulseS)}s`, animationDelay: `${String(firefly.delay / 2)}s` }),
              }}
            />
            <FireflySprite size={bodySize} variant={index} sparkles={index % 3 === 0} reduceMotion={reduceMotion} />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Delicate purple fireflies drifting around the castle grounds and trees.
 * Each one wanders, rises and falls on its own loop, and pulses on its own
 * rhythm; two small groups gather and disperse. Positions are on the artboard,
 * so they stay with the trees at any screen shape.
 * Reduced motion: every firefly stays visible, still and evenly lit.
 */
export function Fireflies({ layer }: FirefliesProps) {
  const reduceMotion = useReducedMotion() ?? false
  return (
    <div aria-hidden="true" data-fireflies={layer} className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* The 1600×900 artboard box, cropped like the scene layers (object-fit: cover, centred) */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: 'max(100%, calc(100dvh * 16 / 9))', aspectRatio: '16 / 9' }}
      >
        {FIREFLIES.filter((f) => f.layer === layer).map((firefly, index) => (
          <FireflyDot key={index} firefly={firefly} index={index} reduceMotion={reduceMotion} />
        ))}
      </div>
    </div>
  )
}
