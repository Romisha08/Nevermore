import { motion, useReducedMotion } from 'framer-motion'

// The final character artwork: a transparent copy of the artist's PNG on a square 1254×1254 canvas.
import morrow from '@assets/characters/morrow-transparent.png'

export type MorrowMood = 'idle' | 'speaking' | 'happy'

export interface MorrowProps {
  mood?: MorrowMood
  /** Height in px (default 180); the box is square, matching the artwork's 1:1 canvas */
  size?: number
  className?: string
}

/** speaking: a single 300 ms bob (design §7.3) */
const SPEAK_S = 0.3
/** happy: a 600 ms twirl with a slight lift */
const HAPPY_S = 0.6

type MoodAnimation = Record<string, number | number[]>

function moodAnimation(mood: MorrowMood, reduceMotion: boolean): MoodAnimation {
  if (reduceMotion) {
    // No bob, twirl or movement: a brief opacity pulse marks the moment instead.
    return mood === 'idle' ? { opacity: 1 } : { opacity: [1, 0.65, 1] }
  }
  if (mood === 'speaking') return { scale: [1, 1.06, 1], rotate: 0, y: 0 }
  if (mood === 'happy') return { scale: 1, rotate: [-8, 8, 0], y: [0, -10, 0] }
  return { scale: 1, rotate: 0, y: 0 }
}

/**
 * Morrow, the Society's ghost guide (design §3.1, §7.3). Decorative image:
 * the scene around Morrow provides the accessible context.
 *
 * - idle: floats (4 s) with a soft glow pulse
 * - speaking: one 300 ms bob (scale 1 → 1.06 → 1)
 * - happy: one 600 ms twirl (rotate −8° → 8° → 0) with a slight lift
 * - reduced motion: no float, bob or twirl; an opacity pulse instead
 */
export function Morrow({ mood = 'idle', size = 180, className = '' }: MorrowProps) {
  const reduceMotion = useReducedMotion() ?? false
  const duration = mood === 'happy' ? HAPPY_S : SPEAK_S

  return (
    <div data-morrow="" data-mood={mood} className={`relative ${className}`} style={{ height: size, width: size }}>
      {/* Soft glow behind Morrow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[25%] rounded-full ${reduceMotion ? '' : 'animate-glow-pulse'}`}
        style={{ background: 'radial-gradient(closest-side, rgba(155, 109, 255, 0.35), rgba(155, 109, 255, 0))' }}
      />
      {/* The float keeps running through every mood, so a bob or twirl never makes Morrow jump. */}
      <div className={`relative h-full w-full ${reduceMotion ? '' : 'animate-float'}`}>
        <motion.img
          src={morrow}
          alt=""
          aria-hidden="true"
          draggable={false}
          // object-contain: the whole character always shows, never cropped or stretched.
          className="h-full w-full select-none object-contain"
          initial={false}
          animate={moodAnimation(mood, reduceMotion)}
          transition={{ duration, ease: 'easeInOut' }}
        />
      </div>
    </div>
  )
}
