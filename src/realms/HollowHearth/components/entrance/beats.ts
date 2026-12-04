import { CAMERA_ORIGIN, EMBER_LEVEL, EMBER_S, FULL_S, OVERSHOOT, cameraSamples, lanternCounterScale, layerScale } from '../../entrance/entranceTimeline'

// Framer Motion props for the entrance's one-off beats (design-system: one-off story beats may use
// Framer Motion). Opacity and transform only. Every value comes from the pure timeline.

type Ease = 'easeIn' | 'easeOut' | 'easeInOut'

export interface OpacityBeat {
  initial: { opacity: number }
  animate: { opacity: number | number[] }
  transition: { delay: number; duration: number; ease: Ease | 'linear'; times?: number[] }
}

/** Fades from `from` to `to`, starting at `at` seconds. */
export function fade(at: number, duration: number, to = 1, from = 0, ease: Ease = 'easeInOut'): OpacityBeat {
  return { initial: { opacity: from }, animate: { opacity: to }, transition: { delay: at, duration, ease } }
}

/** A light waking (entrance spec §4.1): ember, swell with a small overshoot, settle. */
export function wake(start: number, full: number, level = 1): OpacityBeat {
  const ramp = full - start
  return {
    initial: { opacity: 0 },
    animate: { opacity: [0, EMBER_LEVEL * level, Math.min(1, level * (1 + OVERSHOOT)), level] },
    transition: { delay: start, duration: ramp, ease: 'easeInOut', times: [0, EMBER_S / ramp, 0.8, 1] },
  }
}

const SAMPLES = cameraSamples()

/** The camera push for a depth layer, as keyframes sampled from the eased pure camera. */
export function cameraBeat(depth: number) {
  return {
    initial: { scale: 1 },
    animate: { scale: SAMPLES.at.map((t) => layerScale(t, depth)) },
    // The samples already carry the easing; straight lines between quarter-second samples keep
    // the motion continuous with no extra acceleration.
    transition: { duration: FULL_S, times: SAMPLES.times, ease: 'linear' as const },
    style: { transformOrigin: `${String((CAMERA_ORIGIN.x / 1600) * 100)}% ${String((CAMERA_ORIGIN.y / 900) * 100)}%` },
  }
}

/** A lantern's counter-scale, so its own drawing stops growing at 1.5× (decision B7). */
export function lanternCapBeat(x: number, y: number) {
  return {
    initial: { scale: 1 },
    animate: { scale: SAMPLES.at.map((t) => lanternCounterScale(t)) },
    transition: { duration: FULL_S, times: SAMPLES.times, ease: 'linear' as const },
    style: { transformBox: 'view-box' as const, transformOrigin: `${String(x)}px ${String(y)}px` },
  }
}
