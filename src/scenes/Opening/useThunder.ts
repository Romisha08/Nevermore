import { useEffect, useRef, useState } from 'react'

import { useAudio } from '@/hooks/useAudio'

import { seededRandom } from './seededRandom'
import {
  FIRST_STRIKE_MS,
  STORM_TINT_MS,
  STRIKE_INTERVAL_MAX_MS,
  STRIKE_INTERVAL_MIN_MS,
  THUNDER_DELAY_MAX_MS,
  THUNDER_DELAY_MIN_MS,
  THUNDER_SEED,
} from './stormConfig'

export interface ThunderState {
  /** Increments on every animated lightning glow; 0 before the first */
  strikeKey: number
  /** Reduced motion only: the static storm-glow tint is showing */
  stormTint: boolean
}

/**
 * Lightning and thunder scheduler (design §6.5).
 *
 * While `active`, the first strike comes at 3.5 s, then every 9–14 s (seeded,
 * so the storm is the same every time). Each strike shows a soft glow, and
 * distant thunder follows 0.8–1.6 s later. With reduced motion there is no
 * animated glow: when the thunder plays, a static tint switches on for 1.5 s.
 * Only one timer is pending at any moment, and it is cleared on deactivation
 * and unmount. The schedule runs even while muted, so visual cues still appear.
 */
export function useThunder(active: boolean, reducedMotion: boolean): ThunderState {
  const { playSfx } = useAudio()
  const [strikeKey, setStrikeKey] = useState(0)
  const [stormTint, setStormTint] = useState(false)

  // Read the latest preference without restarting the schedule.
  const reducedRef = useRef(reducedMotion)
  useEffect(() => {
    reducedRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    if (!active) return

    const random = seededRandom(THUNDER_SEED)
    const between = (min: number, max: number) => min + random() * (max - min)
    let timer: ReturnType<typeof setTimeout> | undefined

    const schedule = (fn: () => void, ms: number) => {
      timer = setTimeout(fn, ms)
    }

    const strike = () => {
      const interval = between(STRIKE_INTERVAL_MIN_MS, STRIKE_INTERVAL_MAX_MS)
      const delay = between(THUNDER_DELAY_MIN_MS, THUNDER_DELAY_MAX_MS)
      if (!reducedRef.current) {
        setStrikeKey((key) => key + 1)
      }
      schedule(() => {
        thunder(interval - delay)
      }, delay)
    }

    const thunder = (untilNextStrike: number) => {
      playSfx('opening.thunder-distant')
      if (reducedRef.current) {
        setStormTint(true)
        schedule(() => {
          setStormTint(false)
          schedule(strike, untilNextStrike - STORM_TINT_MS)
        }, STORM_TINT_MS)
      } else {
        schedule(strike, untilNextStrike)
      }
    }

    schedule(strike, FIRST_STRIKE_MS)

    return () => {
      if (timer !== undefined) clearTimeout(timer)
      setStormTint(false)
    }
  }, [active, playSfx])

  return { strikeKey, stormTint }
}
