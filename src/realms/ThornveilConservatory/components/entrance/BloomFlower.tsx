import { motion } from 'framer-motion'

import { THORNVEIL_INK as I } from '../../content/palette'
import { BEATS, beatTiming, PETAL_OPEN_S, petalDelay } from '../../entrance/entranceTimeline'
import { beatPlays, tween } from './clock'
import type { Clock, Pose, Tween } from './clock'

// The awakening flower (stage 3): three rings of long, pointed petals that unfurl one after
// another around a luminous golden-green heart, with a slow turn and a few motes. It is drawn as
// small HTML boxes so every petal turns about its own base. Transform and opacity only.

interface Ring {
  count: number
  /** Petal size as a share of the flower box. */
  width: number
  length: number
  base: string
  tip: string
  /** Degrees added to every petal of the ring, so rings interleave. */
  phase: number
}

const RINGS: readonly Ring[] = [
  { count: 9, width: 17, length: 47, base: I.tealDeep, tip: I.emerald, phase: 0 },
  { count: 8, width: 15, length: 37, base: I.forest, tip: I.teal, phase: 22.5 },
  { count: 6, width: 13, length: 26, base: I.moss, tip: I.budGreen, phase: 10 },
]

const gradientId = (ring: number) => `tv-petal-${String(ring)}`

/** A long pointed petal with a soft midrib, drawn base-down in a 40×100 box. */
function Petal({ ring }: { ring: number }) {
  return (
    <svg viewBox="0 0 40 100" aria-hidden="true" className="h-full w-full overflow-visible" preserveAspectRatio="none">
      <path d="M20 100 C4 78 2 40 20 0 C38 40 36 78 20 100 Z" fill={`url(#${gradientId(ring)})`} stroke={I.gold} strokeWidth={0.8} strokeOpacity={0.6} />
      <path d="M20 96 C19 70 19 40 20 8" fill="none" stroke={I.glow} strokeWidth={0.8} opacity={0.45} />
    </svg>
  )
}

/** One petal's unfurl: closed and turned in, then open at its own moment inside the bloom beat. */
function petalTween(clock: Clock, angle: number, extraDelay: number): Tween {
  const closed: Pose = { rotate: angle - 28, scaleX: 0.35, scaleY: 0.3, opacity: 0 }
  const open: Pose = { rotate: angle, scaleX: 1, scaleY: 1, opacity: 1 }
  const t = beatTiming('bloom', clock.offset)
  const ease: Tween['transition']['ease'] = [0.25, 0.1, 0.25, 1]
  // A showing that starts after the bloom has begun shows the flower already open.
  if (t.done || t.joined) return { initial: open, animate: open, transition: { delay: 0, duration: 0, ease } }
  if (clock.frozen) return { initial: closed, animate: closed, transition: { delay: 0, duration: 0, ease } }
  return { initial: closed, animate: open, transition: { delay: t.delay + extraDelay, duration: PETAL_OPEN_S, ease } }
}

const MOTES = [
  { x: -46, y: -20, d: 0 },
  { x: 40, y: -34, d: 0.4 },
  { x: -30, y: 38, d: 0.8 },
  { x: 52, y: 22, d: 1.1 },
  { x: 8, y: -52, d: 1.5 },
  { x: -54, y: 8, d: 1.9 },
] as const

export interface BloomFlowerProps {
  clock: Clock
  lite: boolean
}

export function BloomFlower({ clock, lite }: BloomFlowerProps) {
  const turn = tween(clock, 'turn', { rotate: 0 }, { rotate: 48 }, 'easeInOut')
  const bud = tween(clock, 'bloom', { scale: 1, opacity: 1 }, { scale: 0.55, opacity: 0 }, 'easeIn')
  const glow = tween(clock, 'bloom', { opacity: 0.15, scale: 0.6 }, { opacity: 0.85, scale: 1 }, 'easeOut')
  const pulse = tween(clock, 'pulse', { scale: 0.5, opacity: 0.9 }, { scale: 2.6, opacity: 0 }, 'easeOut')
  const motes = lite ? MOTES.slice(0, 3) : MOTES

  return (
    <div data-thornveil-flower="" className="relative h-full w-full">
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          {RINGS.map((ring, r) => (
            <linearGradient key={gradientId(r)} id={gradientId(r)} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor={ring.base} />
              <stop offset="1" stopColor={ring.tip} />
            </linearGradient>
          ))}
        </defs>
      </svg>
      <motion.div
        {...glow}
        className="absolute -inset-[35%] rounded-full"
        style={{ background: `radial-gradient(circle, ${I.glow}66 0%, ${I.emerald}33 40%, transparent 70%)` }}
      />
      {beatPlays(clock, 'pulse') ? (
        <motion.div
          {...pulse}
          data-thornveil-pulse=""
          className="absolute inset-0 rounded-full"
          style={{ background: `radial-gradient(circle, ${I.glow}cc 0%, ${I.budGreen}55 35%, transparent 68%)` }}
        />
      ) : null}
      <motion.div {...turn} data-thornveil-flower-turn="" className="absolute inset-0">
        {RINGS.map((ring, r) =>
          Array.from({ length: ring.count }, (_, k) => {
            const angle = ring.phase + (360 / ring.count) * k
            return (
              <motion.div
                key={`petal-${String(r)}-${String(k)}`}
                {...petalTween(clock, angle, petalDelay(r, k, ring.count))}
                data-thornveil-petal=""
                className="absolute"
                style={{
                  left: `${String(50 - ring.width / 2)}%`,
                  bottom: '50%',
                  width: `${String(ring.width)}%`,
                  height: `${String(ring.length)}%`,
                  transformOrigin: '50% 100%',
                }}
              >
                <Petal ring={r} />
              </motion.div>
            )
          }),
        )}
        <motion.div {...bud} className="absolute left-[38%] top-[28%] h-[34%] w-[24%]">
          <svg viewBox="0 0 40 60" aria-hidden="true" className="h-full w-full">
            <path d="M20 60 C2 46 4 18 20 0 C36 18 38 46 20 60 Z" fill={I.tealDeep} stroke={I.emerald} strokeWidth={1.5} />
            <path d="M20 58 C10 44 12 22 20 6 M20 58 C30 44 28 22 20 6" fill="none" stroke={I.gold} strokeWidth={0.8} opacity={0.7} />
          </svg>
        </motion.div>
        <div
          className="absolute left-[41%] top-[41%] h-[18%] w-[18%] rounded-full"
          style={{ background: `radial-gradient(circle, ${I.glow} 0%, ${I.budGreen} 45%, ${I.emerald} 100%)` }}
        />
      </motion.div>
      {beatPlays(clock, 'motes')
        ? motes.map((m) => (
            <motion.span
              key={`mote-${String(m.x)}`}
              data-thornveil-mote=""
              className="absolute left-1/2 top-1/2 h-[3%] w-[3%] rounded-full"
              style={{ background: I.glow, boxShadow: `0 0 8px ${I.glow}` }}
              initial={{ x: `${String(m.x * 20)}%`, y: `${String(m.y * 20)}%`, opacity: 0 }}
              animate={{ x: `${String(m.x * 24)}%`, y: `${String(m.y * 20 - 600)}%`, opacity: [0, 1, 0] }}
              transition={{ delay: BEATS.motes[0] - clock.offset + m.d, duration: 2.4, ease: 'easeInOut' }}
            />
          ))
        : null}
    </div>
  )
}
