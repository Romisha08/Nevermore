import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'

import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { FinaleProps } from '@core/realm/types'

import { atelierSession } from '../characters/atelierSession'
import { HUB_INK as I } from '../content/palette'
import { FINALE_BEATS, PIECE_GAP_MS, PIECE_PATHS } from './finaleBeats'

/** The overlay covers the stage the way the artboard does (cover fit), so points line up. */
const ARTBOARD: CSSProperties = { width: 'max(100vw, calc(100vh * 16 / 9))', height: 'max(100vh, calc(100vw * 9 / 16))', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
const MACHINE = { x: 800, y: 470 }
const SHAPE_COLOURS = [I.rose, I.amber, I.cream, I.glass, I.copper, I.amberLight] as const

/**
 * The Grand Inventorium finale (design §5.5, about 7.5 s): the machine shudders awake in the
 * middle of the workshop; eight pieces fly in and assemble with soft clicks; airships rise and
 * propellers spin; colourful shapes float up as the observatory dome opens; Barnaby throws his
 * hat in the air. It ends in the level-2 state. Under Still scene it shows the end state at once.
 * Transform and opacity only; it never touches the volume. The camera lift is not drawn: the
 * shell gives finales no camera control (the Thornveil precedent).
 */
export function AtelierFinale({ still }: FinaleProps) {
  const play = useRealmAudio()
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    if (!still) {
      // Soft wooden clicks as the pieces settle (each event at most once per 150 ms).
      for (let k = 0; k < PIECE_PATHS.length; k += 2)
        timers.push(
          setTimeout(() => {
            play('realm.atelier.snap')
          }, FINALE_BEATS.assemble + 700 + k * PIECE_GAP_MS),
        )
    }
    timers.push(
      setTimeout(
        () => {
          play('realm.finale')
        },
        still ? 0 : FINALE_BEATS.airships,
      ),
      setTimeout(
        () => {
          atelierSession.setHatToss(true)
        },
        still ? 0 : FINALE_BEATS.hatToss,
      ),
    )
    return () => {
      for (const t of timers) clearTimeout(t)
      atelierSession.setHatToss(false)
    }
  }, [still, play])

  const at = (ms: number) => (still ? 0 : ms / 1000)
  return (
    <div aria-hidden="true" data-atelier-finale={still ? 'still' : 'moving'} className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 1600 900" className="absolute" style={ARTBOARD}>
        <defs>
          <radialGradient id="pa-fin-glow">
            <stop offset="0" stopColor={I.glow} stopOpacity="0.75" />
            <stop offset="1" stopColor={I.glow} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* 1 s: the machine shudders awake, and its heart glows */}
        <motion.g
          data-finale-machine=""
          initial={{ x: 0 }}
          animate={still ? { x: 0 } : { x: [0, -4, 4, -3, 3, 0] }}
          transition={{ duration: still ? 0 : 0.8, delay: at(FINALE_BEATS.shudder) }}
        >
          <motion.circle cx={MACHINE.x} cy={MACHINE.y} r="120" fill="url(#pa-fin-glow)" initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: still ? 0 : 1, delay: at(FINALE_BEATS.shudder) }} />
        </motion.g>
        {/* 2.5 s: eight pieces fly in and settle around the machine */}
        {PIECE_PATHS.map((p, k) => (
          <motion.g
            key={`piece-${String(k)}`}
            data-finale-piece=""
            initial={{ x: still ? p.to.x : p.from.x, y: still ? p.to.y : p.from.y, opacity: still ? 1 : 0, rotate: still ? 0 : 90 }}
            animate={{ x: p.to.x, y: p.to.y, opacity: 1, rotate: 0 }}
            transition={{ duration: still ? 0 : 0.7, delay: at(FINALE_BEATS.assemble + k * PIECE_GAP_MS), ease: 'easeOut' }}
          >
            {k % 2 === 0 ? (
              <circle r="16" fill="none" stroke={I.copper} strokeWidth="7" strokeDasharray="5 4" />
            ) : (
              <rect x="-14" y="-10" width="28" height="20" rx="5" fill={I.woodLight} stroke={I.copperDark} strokeWidth="3" />
            )}
          </motion.g>
        ))}
        {/* 4 s: airships rise on their tethers */}
        {[
          { x: 1340, y: 380, w: 120 },
          { x: 260, y: 330, w: 70 },
          { x: 1060, y: 220, w: 60 },
        ].map((a, k) => (
          <motion.g key={`rise-${String(k)}`} data-finale-airship="" initial={{ y: still ? -60 : 0, opacity: still ? 1 : 0 }} animate={{ y: -60, opacity: 1 }} transition={{ duration: still ? 0 : 1.6, delay: at(FINALE_BEATS.airships + k * 200), ease: 'easeOut' }}>
            <ellipse cx={a.x} cy={a.y} rx={a.w} ry={a.w * 0.38} fill={I.rose} stroke={I.plum} strokeWidth="4" opacity="0.92" />
            <path d={`M${String(a.x - a.w)} ${String(a.y)} H${String(a.x + a.w)}`} stroke={I.cream} strokeWidth="3" opacity="0.6" />
          </motion.g>
        ))}
        {/* 5.5 s: colourful shapes float up, and the dome's petals open */}
        {[-60, -30, 0, 30, 60].map((a) => (
          <motion.path
            key={`dome-${String(a)}`}
            data-finale-dome=""
            d="M800 280 C770 230 770 170 800 140 C830 170 830 230 800 280 Z"
            fill={I.glass}
            fillOpacity="0.6"
            stroke={I.copper}
            strokeWidth="3"
            initial={{ rotate: still ? a * 1.4 : 0, opacity: still ? 1 : 0 }}
            animate={{ rotate: a * 1.4, opacity: 1 }}
            transition={{ duration: still ? 0 : 1.2, delay: at(FINALE_BEATS.shapes), ease: 'easeOut' }}
            style={{ transformBox: 'view-box', transformOrigin: '800px 280px' }}
          />
        ))}
        {still
          ? null
          : Array.from({ length: 14 }, (_, k) => (
              <motion.g
                key={`shape-${String(k)}`}
                data-finale-shape=""
                initial={{ x: 380 + k * 64, y: 700, opacity: 0, rotate: 0 }}
                animate={{ x: 380 + k * 64 + (k % 2 ? 30 : -30), y: 140 + (k % 4) * 40, opacity: [0, 1, 0.9], rotate: k % 2 ? 40 : -40 }}
                transition={{ duration: 2.4, delay: at(FINALE_BEATS.shapes + k * 70), ease: 'easeOut' }}
              >
                {k % 3 === 0 ? <path d="M0 0 l10 -14 l10 14 Z" fill={SHAPE_COLOURS[k % SHAPE_COLOURS.length]} /> : k % 3 === 1 ? <rect width="16" height="11" rx="2" fill={SHAPE_COLOURS[k % SHAPE_COLOURS.length]} /> : <path d="M0 0 c6 -10 16 -10 16 0 c0 10 -16 10 -16 0 Z" fill={SHAPE_COLOURS[k % SHAPE_COLOURS.length]} />}
              </motion.g>
            ))}
      </svg>
    </div>
  )
}
