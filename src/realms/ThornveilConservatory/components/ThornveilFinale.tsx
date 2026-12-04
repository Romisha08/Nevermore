import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'

import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { FinaleProps } from '@core/realm/types'

import { keeperSession } from '../characters/keeperSession'
import { THORNVEIL_INK as I } from '../content/palette'
import { FINALE_BEATS, FINALE_BUTTERFLIES } from './finaleBeats'


/** The overlay covers the stage the way the artboard does (cover fit), so points line up. */
const ARTBOARD: CSSProperties = { width: 'max(100vw, calc(100vh * 16 / 9))', height: 'max(100vh, calc(100vw * 9 / 16))', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
const FLOWER = { x: 800, y: 440 }
const GLOWS = [
  { x: 470, y: 336, r: 60 },
  { x: 1130, y: 336, r: 60 },
  { x: 952, y: 412, r: 70 },
  { x: 630, y: 450, r: 150 },
] as const

/**
 * The moonflower finale (design §5.4): the bud trembles and opens petal by petal; a ring of light
 * spreads across the glass roof while the lamps and the pond glow; twelve butterflies rise in a
 * slow spiral as pollen drifts down; the keeper and Fennel look up and smile. Under Still scene
 * it shows the end state at once, with no butterflies or motion. Transform and opacity only. It
 * never touches the volume; its one cue is the shared `realm.finale`.
 *
 * The design's camera glide (zoom 1.0 → 1.15) is not drawn: the shell gives finales no camera
 * control, so the overlay keeps the hub's framing.
 */
export function ThornveilFinale({ still }: FinaleProps) {
  const play = useRealmAudio()
  useEffect(() => {
    const timers = [
      setTimeout(
        () => {
          play('realm.finale')
        },
        still ? 0 : FINALE_BEATS.bloom,
      ),
      setTimeout(
        () => {
          keeperSession.setLookUp(true)
        },
        still ? 0 : FINALE_BEATS.lookUp,
      ),
    ]
    return () => {
      for (const t of timers) clearTimeout(t)
      keeperSession.setLookUp(false)
    }
  }, [still, play])

  const at = (ms: number) => (still ? 0 : ms / 1000)
  return (
    <div aria-hidden="true" data-thornveil-finale={still ? 'still' : 'moving'} className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 1600 900" className="absolute" style={ARTBOARD}>
        <defs>
          <radialGradient id="tv-fin-glow">
            <stop offset="0" stopColor={I.glow} stopOpacity="0.7" />
            <stop offset="1" stopColor={I.glow} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tv-fin-pond">
            <stop offset="0" stopColor={I.turquoise} stopOpacity="0.55" />
            <stop offset="1" stopColor={I.turquoise} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* 3 s: a ring of light across the glass roof, then the lamps and the pond glow */}
        <motion.ellipse
          data-finale-ring=""
          cx="800"
          cy="180"
          rx="200"
          ry="90"
          fill="none"
          stroke={I.glow}
          strokeWidth="10"
          initial={{ scale: still ? 1.6 : 0.3, opacity: still ? 0 : 0 }}
          animate={still ? { scale: 1.6, opacity: 0 } : { scale: [0.3, 1.6], opacity: [0, 0.9, 0] }}
          transition={{ duration: still ? 0 : 1.8, delay: at(FINALE_BEATS.ring), ease: 'easeOut' }}
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
        />
        <motion.ellipse cx="800" cy="200" rx="260" ry="140" fill="url(#tv-fin-glow)" initial={{ opacity: still ? 0.6 : 0 }} animate={{ opacity: 0.6 }} transition={{ duration: still ? 0 : 1.2, delay: at(FINALE_BEATS.ring) }} />
        {GLOWS.map((g, i) => (
          <motion.ellipse
            key={`glow-${String(i)}`}
            data-finale-glow=""
            cx={g.x}
            cy={g.y}
            rx={g.r}
            ry={i === 3 ? g.r * 0.45 : g.r}
            fill={i === 3 ? 'url(#tv-fin-pond)' : 'url(#tv-fin-glow)'}
            initial={{ opacity: still ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: still ? 0 : 1, delay: at(FINALE_BEATS.ring + 400 + i * 200) }}
          />
        ))}
        {/* 1 s: the bud trembles, then opens petal by petal */}
        <circle cx={FLOWER.x} cy={FLOWER.y} r="60" fill="url(#tv-fin-glow)" />
        <motion.g
          initial={{ rotate: 0 }}
          animate={still ? { rotate: 0 } : { rotate: [0, -4, 4, -3, 0] }}
          transition={{ duration: still ? 0 : 0.8, delay: at(FINALE_BEATS.bloom) }}
          style={{ transformBox: 'view-box', transformOrigin: `${String(FLOWER.x)}px ${String(FLOWER.y + 30)}px` }}
        >
          {Array.from({ length: 6 }, (_, k) => (
            <motion.path
              key={`petal-${String(k)}`}
              data-finale-petal=""
              d={`M${String(FLOWER.x)} ${String(FLOWER.y)} C${String(FLOWER.x + 12)} ${String(FLOWER.y - 10)} ${String(FLOWER.x + 12)} ${String(FLOWER.y - 30)} ${String(FLOWER.x)} ${String(FLOWER.y - 38)} C${String(FLOWER.x - 12)} ${String(FLOWER.y - 30)} ${String(FLOWER.x - 12)} ${String(FLOWER.y - 10)} ${String(FLOWER.x)} ${String(FLOWER.y)} Z`}
              fill={k % 2 ? I.moon : I.lavender}
              stroke={I.gold}
              strokeWidth="1.2"
              initial={{ rotate: k * 4, scale: still ? 1 : 0.35, opacity: still ? 1 : 0.6 }}
              animate={{ rotate: k * 60, scale: 1, opacity: 1 }}
              transition={{ duration: still ? 0 : 0.7, delay: at(FINALE_BEATS.bloom + 800 + k * 180), ease: 'easeOut' }}
              style={{ transformBox: 'view-box', transformOrigin: `${String(FLOWER.x)}px ${String(FLOWER.y)}px` }}
            />
          ))}
          <circle cx={FLOWER.x} cy={FLOWER.y} r="9" fill={I.glow} />
        </motion.g>
        {/* 4.5 s: twelve butterflies rise in a slow spiral, and pollen drifts down */}
        {still
          ? null
          : Array.from({ length: FINALE_BUTTERFLIES }, (_, k) => {
              const a = (k / FINALE_BUTTERFLIES) * Math.PI * 2
              const r = 60 + (k % 3) * 40
              return (
                <motion.g
                  key={`bf-${String(k)}`}
                  data-finale-butterfly=""
                  initial={{ x: FLOWER.x, y: FLOWER.y + 120, opacity: 0, scale: 0.6 }}
                  animate={{
                    x: [FLOWER.x, FLOWER.x + Math.cos(a) * r, FLOWER.x + Math.cos(a + 2) * r * 1.6],
                    y: [FLOWER.y + 120, FLOWER.y - 60 - k * 6, FLOWER.y - 260 - k * 10],
                    opacity: [0, 1, 0.9],
                    scale: [0.6, 1, 1],
                  }}
                  transition={{ duration: 3, delay: at(FINALE_BEATS.butterflies + k * 80), ease: 'easeInOut' }}
                >
                  <path d="M0 0 C-8 -10 -14 -4 -10 2 C-12 8 -4 8 0 2 Z M0 0 C8 -10 14 -4 10 2 C12 8 4 8 0 2 Z" fill={k % 3 === 0 ? I.turquoise : k % 3 === 1 ? I.lavender : I.rose} />
                </motion.g>
              )
            })}
        {still
          ? null
          : Array.from({ length: 10 }, (_, k) => (
              <motion.circle
                key={`pollen-${String(k)}`}
                cx={560 + k * 50}
                cy={120 + (k % 4) * 30}
                r="3"
                fill={I.glow}
                initial={{ y: 0, opacity: 0 }}
                animate={{ y: 160, opacity: [0, 0.9, 0] }}
                transition={{ duration: 3, delay: at(FINALE_BEATS.butterflies + k * 120), ease: 'easeIn' }}
              />
            ))}
      </svg>
    </div>
  )
}
