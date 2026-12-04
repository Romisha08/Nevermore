import { useEffect } from 'react'
import { motion } from 'framer-motion'

import { LANTERN_INK as L } from '../../content/palette'
import { MANSION_DOOR, toHub } from '../art/mansionGeometry'
import { hearthArrival, useArrival } from '../arrival'

/** The mansion door on the hub's hill: where the entrance's light came from. */
const DOOR_ON_HILL = toHub({ x: MANSION_DOOR.x + MANSION_DOOR.width / 2, y: MANSION_DOOR.y + MANSION_DOOR.height / 2 })

/**
 * The hub holds the green-blue look for 3 s, then eases into its own identity by 12 s (§5.3):
 * three bands, 1.5 s apart, each fading over 6 s.
 */
const WASH_HOLD_S = 3
const WASH_FADE_S = 6
/** The warm sources come up one at a time: the wash lifts in three bands, the square first. */
const BANDS = [
  { id: 'square', left: '33.3%', width: '33.4%', delay: 0 },
  { id: 'left', left: '0%', width: '33.4%', delay: 1.5 },
  { id: 'right', left: '66.6%', width: '33.4%', delay: 3 },
] as const

const WASH = `linear-gradient(180deg, ${L.navy} 0%, ${L.teal} 55%, ${L.blue} 100%)`

/**
 * The hub's arrival wash (entrance spec §5.3, decision B1): while the entrance plays, the outdoor
 * street beneath is tinted with the four approved entrance colours, so its first visible frame
 * matches the entrance's last. On arrival it holds, then eases off band by band while the hub's own
 * warm rose-and-amber lights come through. After an early dismissal a navy dim veil starts at the
 * entrance's brightness and lifts slowly, so nothing jumps. Opacity only; it never covers the HUD
 * (it lives inside the stage) and never changes saved progress.
 */
export function ArrivalWash() {
  const arrival = useArrival()
  useEffect(() => {
    if (arrival.phase !== 'arrived') return
    const t = setTimeout(
      () => {
        hearthArrival.settle()
      },
      (WASH_HOLD_S + WASH_FADE_S + BANDS[BANDS.length - 1].delay) * 1000,
    )
    return () => {
      clearTimeout(t)
    }
  }, [arrival.phase, arrival.n])
  useEffect(
    () => () => {
      hearthArrival.settle()
    },
    [],
  )

  if (arrival.phase === 'none') return null
  const arrived = arrival.phase === 'arrived'
  return (
    <div aria-hidden="true" data-hh-arrival={arrival.phase} className="pointer-events-none absolute inset-0">
      {BANDS.map((b) => (
        <motion.div
          key={`${b.id}-${String(arrival.n)}`}
          data-hh-wash={b.id}
          className="absolute inset-y-0"
          style={{ left: b.left, width: b.width, background: WASH, opacity: 0.88 }}
          initial={{ opacity: 0.88 }}
          animate={{ opacity: arrived ? 0 : 0.88 }}
          transition={{ delay: arrived ? WASH_HOLD_S + b.delay : 0, duration: arrived ? WASH_FADE_S : 0, ease: 'easeInOut' }}
        />
      ))}
      {/* The mansion's door on its hill, glowing green-blue: the place the child just approached */}
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <motion.circle
          key={`door-${String(arrival.n)}`}
          data-hub-door-glow=""
          cx={DOOR_ON_HILL.x}
          cy={DOOR_ON_HILL.y}
          r="34"
          fill={L.blueGlow}
          initial={{ opacity: 0.8 }}
          animate={{ opacity: arrived ? 0 : 0.8 }}
          transition={{ delay: arrived ? WASH_HOLD_S : 0, duration: arrived ? WASH_FADE_S : 0, ease: 'easeInOut' }}
        />
      </svg>
      {arrived && arrival.dim > 0 ? (
        <motion.div
          key={`veil-${String(arrival.n)}`}
          data-hh-dim-veil={arrival.dim.toFixed(2)}
          className="absolute inset-0"
          style={{ background: L.navy }}
          initial={{ opacity: arrival.dim }}
          animate={{ opacity: 0 }}
          transition={{ duration: arrival.liftS, ease: 'easeOut' }}
        />
      ) : null}
    </div>
  )
}
