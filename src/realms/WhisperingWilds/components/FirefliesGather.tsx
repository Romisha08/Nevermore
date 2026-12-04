import { useEffect } from 'react'
import { motion } from 'framer-motion'

import { seededRandom } from '@core/realm/performance'
import type { RealmTransitionProps } from '@core/realm/types'

import { WILDS_INK } from '../content/palette'

export const GATHER_MS = 2000
export const GATHER_STILL_MS = 400

const random = seededRandom(23)
/** About 20 fireflies start at the screen edges (in % of the viewport). */
const FLIES = Array.from({ length: 20 }, (_, i) => {
  const side = i % 4
  const along = random() * 100
  const from = side === 0 ? { x: along, y: -4 } : side === 1 ? { x: 104, y: along } : side === 2 ? { x: along, y: 104 } : { x: -4, y: along }
  return { from, to: { x: 42 + random() * 16, y: 40 + random() * 16 }, delay: random() * 0.2 }
})

/**
 * "Fireflies gather" (design §5.1): from the night-deep veil, fireflies drift
 * in from the edges (1.4 s), then spread as the veil fades and the forest
 * shows behind them. 2.0 s in all. Under Still scene: a 0.4 s fade with the
 * fireflies as still glints. Transform and opacity only.
 */
export function FirefliesGather({ still, onDone }: RealmTransitionProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, still ? GATHER_STILL_MS : GATHER_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [still, onDone])

  return (
    <div data-fireflies-gather={still ? 'still' : 'moving'} className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-night-deep"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={still ? { duration: GATHER_STILL_MS / 1000 } : { duration: 0.6, delay: 1.4 }}
      />
      {FLIES.map((f, i) => (
        <motion.span
          key={`gather-${String(i)}`}
          data-gather-fly=""
          className="absolute h-2 w-2 rounded-full"
          style={{ left: `${String(still ? f.to.x : f.from.x)}%`, top: `${String(still ? f.to.y : f.from.y)}%`, background: `radial-gradient(closest-side, ${WILDS_INK.gold}, transparent)` }}
          initial={{ opacity: still ? 0.8 : 0 }}
          animate={
            still
              ? { opacity: 0 }
              : {
                  x: [`0vw`, `${String(f.to.x - f.from.x)}vw`, `${String((f.to.x - f.from.x) * 1.4)}vw`],
                  y: [`0vh`, `${String(f.to.y - f.from.y)}vh`, `${String((f.to.y - f.from.y) * 1.4)}vh`],
                  opacity: [0, 1, 0],
                }
          }
          transition={still ? { duration: GATHER_STILL_MS / 1000 } : { duration: GATHER_MS / 1000, times: [0, 0.7, 1], ease: 'easeInOut', delay: f.delay }}
        />
      ))}
    </div>
  )
}
