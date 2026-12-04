import { motion } from 'framer-motion'

import { THORNVEIL_INK as I } from '../../content/palette'
import { BEATS } from '../../entrance/entranceTimeline'
import { BloomFlower } from './BloomFlower'
import { beatPlays, tween } from './clock'
import type { Clock } from './clock'
import { GateFrame, GatePanel, GateVines } from './GateArt'

// Stages 1–6 on one stage. The camera is two nested scales: `approach` brings the gate from far
// away to near, and `travel` carries the view through the opening. The gate has no background of
// its own: behind it is the entrance's black veil, and behind that the realm's real garden, which
// shows through the opening once the veil lifts (ThornveilEntrance). Transform and opacity only.

/** Petals and motes that pass the camera during the travel (stage 6). Offsets in vw / vh. */
const DRIFT = [
  { dx: -42, dy: -18, rot: 160, d: 0, petal: true },
  { dx: 38, dy: -30, rot: -140, d: 0.15, petal: true },
  { dx: -30, dy: 34, rot: 120, d: 0.3, petal: true },
  { dx: 46, dy: 24, rot: -170, d: 0.45, petal: true },
  { dx: -8, dy: -46, rot: 90, d: 0.6, petal: false },
  { dx: 22, dy: 44, rot: 0, d: 0.2, petal: false },
  { dx: -48, dy: 6, rot: 0, d: 0.5, petal: false },
  { dx: 50, dy: -4, rot: 0, d: 0.35, petal: true },
] as const
const DRIFT_S = 1.3

export interface GateCinematicProps {
  clock: Clock
  lite: boolean
}

export function GateCinematic({ clock, lite }: GateCinematicProps) {
  const travel = tween(clock, 'travel', { scale: 1 }, { scale: 8 }, [0.5, 0, 0.9, 0.6])
  const approach = tween(clock, 'approach', { scale: 0.04 }, { scale: 1 }, [0.55, 0, 0.2, 1])
  const appear = tween(clock, 'appear', { opacity: 0 }, { opacity: 1 }, 'easeOut')
  const openLeft = tween(clock, 'open', { rotateY: 0 }, { rotateY: 78 }, [0.45, 0, 0.25, 1])
  const openRight = tween(clock, 'open', { rotateY: 0 }, { rotateY: -78 }, [0.45, 0, 0.25, 1])
  const loosenLeft = tween(clock, 'loosen', { x: '0%', rotate: 0 }, { x: '-9%', rotate: -3 })
  const loosenRight = tween(clock, 'loosen', { x: '0%', rotate: 0 }, { x: '9%', rotate: 3 })
  const flowerAway = tween(clock, 'flowerAway', { opacity: 1 }, { opacity: 0 }, 'easeIn')
  const drift = lite ? DRIFT.slice(0, 4) : DRIFT

  return (
    <div data-thornveil-cinematic="" className="absolute inset-0 overflow-hidden">
      <motion.div {...travel} data-thornveil-travel="" className="absolute inset-0 flex items-center justify-center">
        <motion.div {...approach} data-thornveil-approach="" className="flex items-center justify-center">
          <motion.div {...appear} data-thornveil-gate="" className="relative aspect-[6/5] w-[min(94vw,112dvh)]" style={{ perspective: '1400px' }}>
            <motion.div {...openLeft} data-thornveil-panel="left" className="absolute" style={{ left: '12.5%', top: '7%', width: '37.5%', height: '93%', transformOrigin: '0% 50%' }}>
              <GatePanel clipId="tv-panel-left" />
            </motion.div>
            <motion.div {...openRight} data-thornveil-panel="right" className="absolute" style={{ left: '50%', top: '7%', width: '37.5%', height: '93%', transformOrigin: '100% 50%' }}>
              <div className="h-full w-full" style={{ transform: 'scaleX(-1)' }}>
                <GatePanel clipId="tv-panel-right" />
              </div>
            </motion.div>
            <GateFrame />
            <motion.div {...loosenLeft} data-thornveil-vines="left" className="absolute inset-0" style={{ transformOrigin: '0% 100%' }}>
              <GateVines side="left" />
            </motion.div>
            <motion.div {...loosenRight} data-thornveil-vines="right" className="absolute inset-0" style={{ transformOrigin: '100% 100%' }}>
              <GateVines side="right" />
            </motion.div>
            {/* The flower: centred on the medallion at (600, 560) of the 1200×1000 gate. */}
            <motion.div {...flowerAway} className="absolute" style={{ left: '36%', top: '39.2%', width: '28%', height: '33.6%' }}>
              <BloomFlower clock={clock} lite={lite} />
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      {beatPlays(clock, 'drift')
        ? drift.map((p, i) => (
            <motion.div
              key={`drift-${String(i)}`}
              data-thornveil-drift=""
              className="absolute left-1/2 top-1/2 h-[4vmin] w-[2vmin]"
              initial={{ x: '0vw', y: '0vh', scale: 0.2, rotate: 0, opacity: 0 }}
              animate={{ x: `${String(p.dx)}vw`, y: `${String(p.dy)}vh`, scale: 2.4, rotate: p.rot, opacity: [0, 1, 1, 0] }}
              transition={{ delay: BEATS.drift[0] - clock.offset + p.d, duration: DRIFT_S, ease: 'easeIn' }}
            >
              {p.petal ? (
                <svg viewBox="0 0 40 100" aria-hidden="true" className="h-full w-full">
                  <path d="M20 100 C4 78 2 40 20 0 C38 40 36 78 20 100 Z" fill={i % 2 === 0 ? I.emerald : I.budGreen} opacity={0.9} />
                </svg>
              ) : (
                <span className="block h-1/2 w-full rounded-full" style={{ background: I.glow, boxShadow: `0 0 10px ${I.glow}` }} />
              )}
            </motion.div>
          ))
        : null}
    </div>
  )
}
