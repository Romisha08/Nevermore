import { seededRandom } from '@core/realm/performance'

import { WILDS_INK } from '../../content/palette'
import { Conifer, Foliage, FogBand } from '../art/forestKit'

/** Three rows of distant trees, each row hazier, and two woodland houses (L2). Decorative. */
export function FarForest({ awake, fade }: { awake: boolean; fade: string }) {
  const rows = [
    { base: 520, h: 150, colour: WILDS_INK.deepTeal, seed: 3, step: 46 },
    { base: 560, h: 190, colour: WILDS_INK.forest, seed: 5, step: 58 },
  ]
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-far-forest="">
      {rows.map((row, r) => {
        const random = seededRandom(row.seed)
        return (
          <g key={`row-${String(r)}`} opacity={r === 0 ? 0.75 : 1}>
            {Array.from({ length: Math.ceil(1700 / row.step) }, (_, i) => {
              const x = -40 + i * row.step + random() * 20
              // Leave the centre open, so the Whispering Tree stands alone.
              if (x > 640 && x < 960) return null
              const h = row.h * (0.7 + random() * 0.5)
              return random() > 0.35 ? (
                <Conifer key={i} x={x} base={row.base} h={h} w={h * 0.42} colour={row.colour} rim={WILDS_INK.moon} />
              ) : (
                <Foliage key={i} x={x} y={row.base - h * 0.55} r={h * 0.32} seed={i + row.seed * 100} tone={{ dark: row.colour, mid: row.colour, light: WILDS_INK.teal }} count={5} />
              )
            })}
            <rect x="-100" y={row.base - 4} width="1800" height="400" fill={row.colour} />
          </g>
        )
      })}
      <FogBand id="far-haze" y={440} h={150} colour={WILDS_INK.moon} opacity={0.16} />
      {/* A woodland house on the left hill */}
      <g data-house="left">
        <path d="M190 560 L240 512 L290 560 Z" fill={WILDS_INK.bark} />
        <rect x="200" y="558" width="80" height="54" fill={WILDS_INK.nightMid} stroke={WILDS_INK.forest} strokeWidth="2" />
        <rect x="262" y="500" width="12" height="28" fill={WILDS_INK.bark} />
        <rect x="216" y="570" width="22" height="18" rx="3" fill={WILDS_INK.elevated} />
        <rect x="216" y="570" width="22" height="18" rx="3" fill={WILDS_INK.amberLight} opacity={awake ? 1 : 0} style={{ transition: fade }} data-window="left" />
      </g>
    </svg>
  )
}
