import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import lantern from '@assets/scenes/opening/lantern.svg'

import { ENTRY_FLARE_MS, ENTRY_FLARE_SCALE } from '../stormConfig'

export interface EntryLanternProps {
  /** A returning visitor: the lantern replays the story */
  returning: boolean
  /** Called once, after the 600 ms flare */
  onEnter: () => void
  /** Optional: called once, the moment the lantern is activated, with its on-screen box (for the gathering effect) */
  onActivate?: (lanternBox: DOMRect) => void
  className?: string
}

const FLARE_S = ENTRY_FLARE_MS / 1000

/**
 * The glowing lantern that starts the opening (design §6.6). A native button,
 * so click, Enter and Space all work. On activation it flares and fades over
 * 600 ms, then calls `onEnter`. Further activations during the flare are ignored.
 */
export function EntryLantern({ returning, onEnter, onActivate, className = '' }: EntryLanternProps) {
  const reduceMotion = useReducedMotion() ?? false
  const [flaring, setFlaring] = useState(false)
  const activatedRef = useRef(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Read the latest callback when the flare ends.
  const onEnterRef = useRef(onEnter)
  useEffect(() => {
    onEnterRef.current = onEnter
  }, [onEnter])

  useEffect(
    () => () => {
      clearTimeout(timerRef.current)
    },
    [],
  )

  function handleActivate() {
    if (activatedRef.current) return
    activatedRef.current = true
    setFlaring(true)
    // Measured before the flare changes the lantern's size.
    if (onActivate && buttonRef.current) onActivate(buttonRef.current.getBoundingClientRect())
    timerRef.current = setTimeout(() => {
      onEnterRef.current()
    }, ENTRY_FLARE_MS)
  }

  const label = returning ? 'Watch the story again' : 'Enter Nevermore'
  const caption = returning ? 'Tap the lantern to watch the story again' : 'Tap the lantern to enter'

  // Reduced motion: the flare is a fade only.
  const flare = reduceMotion
    ? { opacity: 0 }
    : { opacity: [1, 1, 0], scale: ENTRY_FLARE_SCALE, filter: 'brightness(1.6)' }

  return (
    <div className={`flex flex-col items-center gap-space-3 ${className}`}>
      <motion.button
        ref={buttonRef}
        type="button"
        aria-label={label}
        data-flaring={flaring ? 'true' : 'false'}
        onClick={handleActivate}
        className={[
          'relative h-24 w-24 rounded-full',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lantern-amber-light',
        ].join(' ')}
        initial={false}
        animate={flaring ? flare : { opacity: 1, scale: 1, filter: 'brightness(1)' }}
        transition={{ duration: FLARE_S, ease: 'easeOut' }}
      >
        <span className={`block h-full w-full ${reduceMotion ? '' : 'animate-float'}`}>
          <img
            src={lantern}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`h-full w-full select-none object-contain ${reduceMotion ? '' : 'animate-glow-pulse'}`}
          />
        </span>
      </motion.button>
      <motion.p
        data-lantern-caption=""
        className="rounded-full bg-night-deep/75 px-space-4 py-space-1 text-center font-ui text-body text-parchment-light"
        initial={false}
        animate={{ opacity: flaring ? 0 : 1 }}
        transition={{ duration: FLARE_S, ease: 'easeOut' }}
      >
        {caption}
      </motion.p>
    </div>
  )
}
