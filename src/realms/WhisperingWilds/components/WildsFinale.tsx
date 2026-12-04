import { useEffect } from 'react'
import { motion } from 'framer-motion'

import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import { seededRandom } from '@core/realm/performance'
import type { FinaleProps } from '@core/realm/types'

import { WILDS_INK } from '../content/palette'

/** The beats of design §5.1, in ms. FinaleLayer shows the captions and caps the length at 8 s. */
const FINALE_BEATS = { glow: 500, unfold: 1500, leaves: 3000, salem: 4500, settle: 6000 } as const

const random = seededRandom(77)
const SPARKS = Array.from({ length: 16 }, () => ({ x: 600 + random() * 400, y: 140 + random() * 200, d: random() * 0.8 }))
const LANTERNS = [300, 520, 800, 1080, 1300]

/** The cover-fitted artboard box, matching the stage, so beats line up with the tree. */
const ARTBOARD = {
  width: 'max(100vw, calc(100vh * 16 / 9))',
  height: 'max(100vh, calc(100vw * 9 / 16))',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
} as const

/**
 * The Whispering Tree wakes (design §5.1 finale). Over the already-awake
 * forest: the night lifts, a warm glow rises at the tree's base, golden
 * sparks unfurl and lanterns light left to right. Under Still scene the end
 * state shows at once. Music and ambience are never touched (REQ-R07-10).
 */
export function WildsFinale({ still }: FinaleProps) {
  const play = useRealmAudio()
  useEffect(() => {
    const t = setTimeout(
      () => {
        play('realm.finale')
      },
      still ? 0 : FINALE_BEATS.leaves,
    )
    return () => {
      clearTimeout(t)
    }
  }, [still, play])

  const at = (ms: number) => (still ? 0 : ms / 1000)
  return (
    <div aria-hidden="true" data-wilds-finale={still ? 'still' : 'moving'} className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0 bg-night-deep" initial={{ opacity: still ? 0 : 0.6 }} animate={{ opacity: 0 }} transition={{ duration: still ? 0 : 3, delay: at(FINALE_BEATS.glow) }} />
      <svg viewBox="0 0 1600 900" className="absolute" style={ARTBOARD}>
        <motion.circle
          data-finale-glow=""
          cx="800"
          cy="520"
          r="220"
          fill={WILDS_INK.gold}
          initial={{ opacity: still ? 0.25 : 0, y: still ? -120 : 60 }}
          animate={{ opacity: 0.25, y: -120 }}
          transition={{ duration: still ? 0 : 2.5, delay: at(FINALE_BEATS.glow) }}
        />
        {SPARKS.map((s, i) => (
          <motion.circle
            key={`spark-${String(i)}`}
            cx={s.x}
            cy={s.y}
            r="4"
            fill={WILDS_INK.gold}
            initial={{ opacity: still ? 0.9 : 0, scale: still ? 1 : 0.4 }}
            animate={{ opacity: 0.9, scale: 1 }}
            transition={{ duration: still ? 0 : 0.8, delay: at(FINALE_BEATS.leaves) + (still ? 0 : s.d) }}
          />
        ))}
        {LANTERNS.map((x, i) => (
          <motion.circle
            key={`lamp-${String(x)}`}
            data-finale-lantern={i}
            cx={x}
            cy="300"
            r="26"
            fill={WILDS_INK.amberLight}
            initial={{ opacity: still ? 0.5 : 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ duration: still ? 0 : 0.5, delay: at(FINALE_BEATS.leaves) + (still ? 0 : i * 0.25) }}
          />
        ))}
      </svg>
    </div>
  )
}
