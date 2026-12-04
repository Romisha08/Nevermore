import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'

import { useRealmAudio } from '@core/realm/hooks/useRealmAudio'
import type { FinaleProps } from '@core/realm/types'

import { VillagerFigure } from '../characters/VillagerFigure'
import { HEARTH_INK as I } from '../content/palette'
import { FINALE_BEATS, FINALE_LANTERNS } from './finaleBeats'

/** The overlay covers the stage the way the artboard does (cover fit), so points line up. */
const ARTBOARD: CSSProperties = { width: 'max(100vw, calc(100vh * 16 / 9))', height: 'max(100vh, calc(100vw * 9 / 16))', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }

const WALKERS = [
  { id: 'wren', from: 420, to: 740, flip: false },
  { id: 'ferris', from: 1180, to: 800, flip: true },
  { id: 'tobias', from: 300, to: 680, flip: false },
  { id: 'hester', from: 1300, to: 900, flip: true },
] as const

/**
 * The village finale (design §5.6): the villagers turn toward each other and walk into the square;
 * Mabel hands round warm rolls and Wren and Ferris sit together; lanterns light along every street,
 * window by window; the mansion windows glow and Dame Hester waves. Under Still scene it shows the
 * end state at once with no motion. Transform and opacity only. It never touches the volume; its
 * one cue is the shared `realm.finale`. The design's opening camera drift is not drawn: the shell
 * gives finales no camera control.
 */
export function HearthFinale({ still }: FinaleProps) {
  const play = useRealmAudio()
  useEffect(() => {
    const t = setTimeout(
      () => {
        play('realm.finale')
      },
      still ? 0 : FINALE_BEATS.walkIn,
    )
    return () => {
      clearTimeout(t)
    }
  }, [still, play])

  const at = (ms: number) => (still ? 0 : ms / 1000)
  const dur = (s: number) => (still ? 0 : s)
  return (
    <div aria-hidden="true" data-hh-finale={still ? 'still' : 'moving'} className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 1600 900" className="absolute" style={ARTBOARD}>
        <defs>
          <radialGradient id="hh-fin-glow">
            <stop offset="0" stopColor={I.glow} stopOpacity="0.7" />
            <stop offset="1" stopColor={I.glow} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* The square becomes warm and welcoming */}
        <motion.ellipse cx="800" cy="600" rx="420" ry="130" fill="url(#hh-fin-glow)" initial={{ opacity: still ? 0.7 : 0 }} animate={{ opacity: 0.7 }} transition={{ duration: dur(2), delay: at(FINALE_BEATS.gather) }} />
        {/* 1 s: the villagers turn toward each other and walk in */}
        {WALKERS.map((w) => (
          <motion.g key={w.id} data-finale-villager={w.id} initial={{ x: still ? w.to - w.from : 0 }} animate={{ x: w.to - w.from }} transition={{ duration: dur(2), delay: at(FINALE_BEATS.walkIn), ease: 'easeInOut' }}>
            <VillagerFigure id={w.id} x={w.from} y={660} scale={0.55} expression="happy" flip={w.flip} still={still} />
          </motion.g>
        ))}
        {/* 3 s: Mabel hands round warm rolls */}
        <motion.g data-finale-mabel="" initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: dur(0.8), delay: at(FINALE_BEATS.gather) }}>
          <VillagerFigure id="mabel" x={840} y={668} scale={0.55} expression="happy" still={still} />
          {[0, 1, 2].map((k) => (
            <ellipse key={`roll-${String(k)}`} cx={800 + k * 30} cy="600" rx="9" ry="6" fill={I.amberLight} stroke={I.timber} strokeWidth="1.5" />
          ))}
        </motion.g>
        {/* 4.5 s: lanterns light along every street, window by window */}
        {Array.from({ length: FINALE_LANTERNS }, (_, k) => (
          <motion.circle
            key={`fl-${String(k)}`}
            data-finale-lantern=""
            cx={260 + k * 120}
            cy={380 + Math.sin((k / (FINALE_LANTERNS - 1)) * Math.PI) * 40}
            r="12"
            fill={I.glow}
            initial={{ opacity: still ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: dur(0.6), delay: at(FINALE_BEATS.lanterns + k * 120) }}
          />
        ))}
        {/* 6 s: the mansion windows glow, and Dame Hester waves from her door */}
        <motion.g data-finale-mansion="" initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: dur(1), delay: at(FINALE_BEATS.mansion) }}>
          {[
            [718, 198],
            [748, 212],
            [856, 196],
            [886, 216],
          ].map(([x, y]) => (
            <circle key={`mwin-${String(x)}`} cx={x} cy={y} r="14" fill="url(#hh-fin-glow)" />
          ))}
          <VillagerFigure id="hester" x={800} y={250} scale={0.18} expression="happy" still={still} />
        </motion.g>
      </svg>
    </div>
  )
}
