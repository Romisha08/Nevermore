import { useCallback, useEffect, useRef } from 'react'
import type { ComponentType } from 'react'
import { motion } from 'framer-motion'

import type { RealmTransitionProps } from '@core/realm/types'

/** The longest an entry transition may take before the child can act (REQ-R01-07). */
export const MAX_ENTRY_MS = 2500

export interface RealmTransitionShellProps {
  Transition: ComponentType<RealmTransitionProps>
  still: boolean
  onDone: () => void
  /** Overrides MAX_ENTRY_MS (the Crypt's first-entry cinematic only, REQ-R13-08). */
  maxMs?: number
}

/**
 * Plays a realm's own entry transition over a night-deep veil (design §8),
 * the colour the Atlas fades to. Any key or pointer press finishes it at
 * once, and it never runs longer than 2.5 s. Under Still scene the realm's
 * transition gets `still` and should be a 0.4 s opacity fade.
 */
export function RealmTransitionShell({ Transition, still, onDone, maxMs = MAX_ENTRY_MS }: RealmTransitionShellProps) {
  const done = useRef(false)
  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    onDone()
  }, [onDone])

  useEffect(() => {
    const timer = setTimeout(finish, maxMs)
    const skip = () => {
      finish()
    }
    window.addEventListener('keydown', skip, true)
    window.addEventListener('pointerdown', skip, true)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', skip, true)
      window.removeEventListener('pointerdown', skip, true)
    }
  }, [finish, maxMs])

  return (
    <motion.div
      aria-hidden="true"
      data-realm-transition=""
      className="pointer-events-none fixed inset-0 z-modal"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
    >
      <Transition still={still} onDone={finish} />
    </motion.div>
  )
}
