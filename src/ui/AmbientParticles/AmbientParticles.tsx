import { useMemo } from 'react'

import { seededRandom } from '@core/realm/performance'
import type { DetailLevel } from '@core/realm/types'

import { particleCap } from './particleCap'

export type ParticleKind = 'mote' | 'leaf' | 'firefly'

export interface AmbientParticlesProps {
  /** How many the scene would like; the cap for the current mode always wins. */
  count: number
  context: 'hub' | 'activity'
  kind: ParticleKind
  color: string
  detail: DetailLevel
  still: boolean
  seed: number
  /** Area on the artboard, in world units. Defaults to the whole artboard. */
  area?: { x: number; y: number; width: number; height: number }
}

const ANIMATION: Record<ParticleKind, string> = {
  mote: 'animate-realm-mote-rise',
  leaf: 'animate-realm-leaf-drift',
  firefly: 'animate-firefly-drift-a',
}

/** Seeded ambient particles: the same layout every render and every test run. Decorative. */
export function AmbientParticles({ count, context, kind, color, detail, still, seed, area }: AmbientParticlesProps) {
  const n = Math.min(count, particleCap(context, detail, still))
  const box = area ?? { x: 0, y: 0, width: 1600, height: 900 }
  const items = useMemo(() => {
    const random = seededRandom(seed)
    return Array.from({ length: n }, () => ({
      x: box.x + random() * box.width,
      y: box.y + random() * box.height,
      size: 3 + random() * 5,
      delay: -random() * 7,
      duration: 5 + random() * 3,
    }))
  }, [n, seed, box.x, box.y, box.width, box.height])
  if (n === 0) return null
  return (
    <div aria-hidden="true" data-particles={kind} className="pointer-events-none absolute inset-0">
      {items.map((p, i) => (
        <span
          key={`p-${String(i)}`}
          data-particle=""
          className={`absolute rounded-full ${ANIMATION[kind]}`}
          style={{
            left: `${(p.x / 1600) * 100}%`,
            top: `${(p.y / 900) * 100}%`,
            width: p.size,
            height: kind === 'leaf' ? p.size * 0.6 : p.size,
            background: kind === 'leaf' ? color : `radial-gradient(closest-side, ${color}, transparent)`,
            animationDelay: `${p.delay.toFixed(2)}s`,
            animationDuration: `${p.duration.toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  )
}
