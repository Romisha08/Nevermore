import { motion } from 'framer-motion'

import { ATELIER_INK as I } from '../../content/palette'

/** When the shutter starts to roll up, and how long it takes (it is gone at 1.8 s of 1.9 s). */
const SHUTTER_AT = 1.1
const SHUTTER_S = 0.7
/** Shutter boards: tops every 64 units, each 56 tall with an 8-unit groove below it. */
const SLATS = Array.from({ length: 14 }, (_, i) => i * 64)
const SLAT_H = 56

/**
 * The approved repeat-entry transition "The invention activates" (design §5.5, 1.9 s). On the
 * dark veil a small contraption (bellows, a wheel and a lever) shudders, its lever flips, and a
 * rolling shutter lifts upward to reveal the kingdom. One-off beats on transform and opacity
 * only; the wheel turns a quarter, so nothing spins fast.
 */
export function InventionActivates() {
  return (
    <motion.div
      data-atelier-shutter=""
      className="absolute inset-0 overflow-hidden"
      style={{ background: I.void }}
      initial={{ y: '0%' }}
      animate={{ y: '-100%' }}
      transition={{ delay: SHUTTER_AT, duration: SHUTTER_S, ease: 'easeInOut' }}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* Dim filled boards with dark grooves between them: a rolling shutter, not scan lines. */}
        {SLATS.map((y) => (
          <g key={y}>
            <path d={`M-20 ${y} H1620 V${y + SLAT_H} H-20 Z`} fill={I.violet} opacity={0.22} />
            <path d={`M-20 ${y + 6} H1620`} stroke={I.violet} strokeWidth={4} opacity={0.3} />
          </g>
        ))}
        {/* The bottom rail and its pull handle. */}
        <path d="M-20 868 H1620 V900 H-20 Z" fill={I.copper} opacity={0.55} />
        <path d="M760 884 Q800 920 840 884" fill="none" stroke={I.cream} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        <motion.g
          initial={{ x: 0 }}
          animate={{ x: [0, -3, 3, -2, 2, 0] }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          <g transform="translate(800 450)">
            {/* The bellows: a pleated box that squeezes once. */}
            <motion.path
              d="M-150 -30 L-120 -40 L-130 -20 L-110 -28 L-120 -6 L-100 -14 L-100 30 L-150 30 Z"
              fill={I.rose}
              opacity={0.85}
              style={{ originX: 1 }}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: [1, 0.7, 1] }}
              transition={{ delay: 0.2, duration: 0.6, ease: 'easeInOut' }}
            />
            {/* The wheel: rim and six spokes; a quarter turn. */}
            <motion.g initial={{ rotate: 0 }} animate={{ rotate: 90 }} transition={{ delay: 0.4, duration: 0.8, ease: 'easeInOut' }}>
              <path d="M0 -48 A48 48 0 1 1 -0.1 -48 Z" fill="none" stroke={I.copper} strokeWidth={8} />
              {[0, 60, 120].map((a) => (
                <path key={a} d="M0 -44 V44" stroke={I.cream} strokeWidth={4} transform={`rotate(${a})`} />
              ))}
            </motion.g>
            {/* The lever: it flips from left to right. */}
            <path d="M84 36 H124" stroke={I.copper} strokeWidth={10} strokeLinecap="round" />
            <g transform="translate(104 36)">
              <motion.g initial={{ rotate: -40 }} animate={{ rotate: 40 }} transition={{ delay: 0.6, duration: 0.5, ease: 'easeInOut' }}>
                <path d="M0 0 V-70" stroke={I.cream} strokeWidth={7} strokeLinecap="round" />
                <path d="M-10 -78 Q0 -92 10 -78 Q0 -66 -10 -78 Z" fill={I.amber} />
              </motion.g>
            </g>
          </g>
        </motion.g>
      </svg>
    </motion.div>
  )
}
