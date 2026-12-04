import type { CSSProperties } from 'react'

import { THORNVEIL_INK as I } from '../../content/palette'

/** Wings flap about the body: the left wing from its right edge, the right wing mirrored. */
const LEFT_WING: CSSProperties = { transformBox: 'fill-box', transformOrigin: '100% 50%' }
const RIGHT_WING = { transformBox: 'fill-box', transformOrigin: '0% 50%', '--flap': '14deg' } as CSSProperties

// Fog, butterflies and the level-3 fireflies. Each renders only when its loop may run, so Still
// scene draws none of them. Transform and opacity only.

/** Low drifting fog: two soft bands. Fog drift may loop over 35–70 s (design-system exception). */
export function Fog({ thin }: { thin: boolean }) {
  return (
    <div aria-hidden="true" data-fog="" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="animate-fog-drift absolute left-[-20%] top-[44%] h-[14%] w-[140%]" style={{ opacity: thin ? 0.12 : 0.24, background: `linear-gradient(to bottom, transparent, ${I.moon}, transparent)` }} />
      <div className="animate-fog-drift absolute left-[-30%] top-[70%] h-[18%] w-[160%]" style={{ opacity: thin ? 0.1 : 0.2, background: `linear-gradient(to bottom, transparent, ${I.turquoise}, transparent)`, animationDelay: '-24s' }} />
    </div>
  )
}

const FLIGHTS = [
  { x: 36, y: 30, drift: 'animate-firefly-drift-a', colour: I.lavender },
  { x: 58, y: 56, drift: 'animate-firefly-drift-b', colour: I.rose },
  { x: 72, y: 24, drift: 'animate-firefly-drift-c', colour: I.turquoise },
] as const

/** Butterflies at three depths (design §5.4), each on a long drift with a 2 s wing flap. */
export function Butterflies({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <div aria-hidden="true" data-butterflies={count} className="pointer-events-none absolute inset-0">
      {FLIGHTS.slice(0, count).map((f, i) => (
        <div key={`bf-${String(i)}`} className={`absolute ${f.drift}`} style={{ left: `${String(f.x)}%`, top: `${String(f.y)}%`, width: `${String(1.6 - i * 0.3)}%`, aspectRatio: '1.4' }}>
          <svg viewBox="-14 -10 28 20" className="h-full w-full overflow-visible">
            <path className="animate-realm-wing-flap" style={LEFT_WING} d="M0 0 C-8 -10 -14 -4 -10 2 C-12 8 -4 8 0 2 Z" fill={f.colour} />
            <path className="animate-realm-wing-flap" style={RIGHT_WING} d="M0 0 C8 -10 14 -4 10 2 C12 8 4 8 0 2 Z" fill={f.colour} />
            <ellipse rx="1.2" ry="5" fill={I.night} />
          </svg>
        </div>
      ))}
    </div>
  )
}

/** Level 3: turquoise fireflies rise gently from the pond (design §5.4 restoration). */
export function PondFireflies({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <div aria-hidden="true" data-pond-fireflies={count} className="pointer-events-none absolute inset-0">
      {Array.from({ length: count }, (_, k) => (
        <span
          key={`ff-${String(k)}`}
          className="animate-realm-mote-rise absolute rounded-full"
          style={{
            left: `${String(29 + ((k * 37) % 22))}%`,
            top: `${String(42 + ((k * 23) % 10))}%`,
            width: 7,
            height: 7,
            background: `radial-gradient(closest-side, ${I.turquoise}, transparent)`,
            animationDelay: `${String(-k * 0.9)}s`,
          }}
        />
      ))}
    </div>
  )
}
