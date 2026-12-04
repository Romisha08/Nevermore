import { useEffect } from 'react'
import { motion } from 'framer-motion'

import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import { seededRandom } from '@core/realm/performance'
import type { FinaleProps } from '@core/realm/types'

import { ATH_INK as I } from '../content/palette'

/** The beats of design §5.2, in ms. FinaleLayer shows the captions and caps the length at 8 s. */
const BEATS = { open: 1000, pages: 2500, words: 4000, glass: 5500 } as const

const random = seededRandom(91)
/** Twelve pages lift from the storybook and float outward in a slow arc. */
const PAGES = Array.from({ length: 12 }, (_, i) => {
  const angle = Math.PI * (0.1 + (0.8 * i) / 11)
  return { x: 800 - Math.cos(angle) * (360 + random() * 120), y: 640 - Math.sin(angle) * (300 + random() * 120), r: (random() - 0.5) * 30, d: random() * 0.6 }
})
/** The missing words fly home to the shelves as gold glyphs. */
const GLYPHS = Array.from({ length: 10 }, (_, i) => ({ x: i % 2 ? 1120 + random() * 160 : 320 + random() * 160, y: 220 + random() * 360, d: random() * 0.8 }))

const ARTBOARD = {
  width: 'max(100vw, calc(100vh * 16 / 9))',
  height: 'max(100vh, calc(100vw * 9 / 16))',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
} as const

/**
 * The stories wake (design §5.2 finale). Light rises from the storybook,
 * twelve pages float out in an arc, the missing words fly home to the shelves
 * as gold glyphs, and the stained glass warms. Under Still scene the end state
 * shows at once. Music and ambience are never touched (REQ-R07-10).
 */
export function AthenaeumFinale({ still }: FinaleProps) {
  const play = useRealmAudio()
  useEffect(() => {
    const t = setTimeout(
      () => {
        play('realm.finale')
      },
      still ? 0 : BEATS.pages,
    )
    return () => {
      clearTimeout(t)
    }
  }, [still, play])
  const at = (ms: number) => (still ? 0 : ms / 1000)
  return (
    <div aria-hidden="true" data-athenaeum-finale={still ? 'still' : 'moving'} className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0 bg-night-deep" initial={{ opacity: still ? 0 : 0.55 }} animate={{ opacity: 0 }} transition={{ duration: still ? 0 : 2.5, delay: at(BEATS.open) }} />
      <svg viewBox="0 0 1600 900" className="absolute" style={ARTBOARD}>
        <motion.path data-finale-light="" d="M690 660 L800 360 L910 660 Z" fill={I.glow} initial={{ opacity: still ? 0.3 : 0 }} animate={{ opacity: 0.3 }} transition={{ duration: still ? 0 : 1.5, delay: at(BEATS.open) }} />
        <motion.circle data-finale-window="" cx="800" cy="200" r="200" fill={I.amberLight} initial={{ opacity: still ? 0.22 : 0 }} animate={{ opacity: 0.22 }} transition={{ duration: still ? 0 : 1.4, delay: at(BEATS.glass) }} />
        {PAGES.map((p, i) => (
          <motion.g key={`page-${String(i)}`} data-finale-page="" initial={{ x: still ? p.x - 800 : 0, y: still ? p.y - 660 : 0, opacity: still ? 0.9 : 0 }} animate={{ x: p.x - 800, y: p.y - 660, opacity: 0.9 }} transition={{ duration: still ? 0 : 2.2, delay: at(BEATS.pages) + (still ? 0 : p.d), ease: 'easeOut' }}>
            <g transform={`translate(800 660) rotate(${String(p.r)})`}>
              <rect x="-26" y="-18" width="52" height="36" rx="3" fill={I.paper} />
              <path d="M-18 -6 h36 M-18 2 h36 M-18 10 h22" stroke={I.gold} strokeWidth="2.4" />
            </g>
          </motion.g>
        ))}
        {GLYPHS.map((g, i) => (
          <motion.circle key={`glyph-${String(i)}`} data-finale-glyph="" cx={g.x} cy={g.y} r="6" fill={I.glow} initial={{ opacity: still ? 1 : 0, scale: still ? 1 : 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: still ? 0 : 0.8, delay: at(BEATS.words) + (still ? 0 : g.d) }} />
        ))}
      </svg>
    </div>
  )
}
