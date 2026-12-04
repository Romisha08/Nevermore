import type { CSSProperties } from 'react'

import type { LightingRigConfig } from '@core/realm/types'
import { artPosition } from '@ui/ParallaxStage'

export interface LightingRigProps {
  config: LightingRigConfig
  /** Beams breathe slowly only when true (full detail, not Still scene). */
  animate: boolean
}

/**
 * A realm's light (design §2.2): an ambient wash, soft skewed beams and warm
 * point glows, all flat gradients (no filters, no blend modes). Decorative.
 */
export function LightingRig({ config, animate }: LightingRigProps) {
  return (
    <div aria-hidden="true" data-lighting="" className="pointer-events-none absolute inset-0" style={{ '--rim': config.rim } as CSSProperties}>
      <div className="absolute inset-0" style={{ background: config.ambient, opacity: config.ambientOpacity }} />
      {config.beams.map((b, i) => (
        // The configured opacity sits on the wrapper; the breathing animation
        // (which animates opacity) runs inside it, so it cannot override it.
        <div
          key={`beam-${String(i)}`}
          className="absolute origin-top"
          style={{
            ...artPosition(b.x, b.y),
            width: `${(b.width / 1600) * 100}%`,
            height: `${(b.length / 900) * 100}%`,
            transform: `translateX(-50%) rotate(${String(b.angle)}deg)`,
            opacity: b.opacity,
          }}
        >
          <div
            data-beam=""
            className={`h-full w-full ${animate ? 'animate-realm-beam-breathe' : ''}`}
            style={{ background: `linear-gradient(to bottom, ${b.color}, transparent)` }}
          />
        </div>
      ))}
      {config.glows.map((g, i) => (
        <div
          key={`glow-${String(i)}`}
          data-glow=""
          className="absolute rounded-full"
          style={{
            ...artPosition(g.x, g.y),
            width: `${((g.radius * 2) / 1600) * 100}%`,
            aspectRatio: '1',
            transform: 'translate(-50%, -50%)',
            opacity: g.opacity,
            background: `radial-gradient(closest-side, ${g.color}, transparent)`,
          }}
        />
      ))}
    </div>
  )
}
