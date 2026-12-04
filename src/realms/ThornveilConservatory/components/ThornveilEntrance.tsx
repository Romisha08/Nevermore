import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

import { audioManager } from '@core/audio'
import { useProgressStore } from '@core/progress/progressStore'
import { useRealmMotion } from '@core/realm/hooks/useRealmMotion'
import type { RealmTransitionProps } from '@core/realm/types'

import { THORNVEIL_INK as I } from '../content/palette'
import {
  BEATS,
  decideThornveilEntry,
  ENTRANCE_CAPTIONS,
  entryLengthMs,
  shouldMarkSeen,
  START_AT,
  STILL_FADE_S,
  STILL_S,
} from '../entrance/entranceTimeline'
import type { ThornveilEntryMode } from '../entrance/entranceTimeline'
import { tween } from './entrance/clock'
import type { Clock } from './entrance/clock'
import { GateCinematic } from './entrance/GateCinematic'

const REALM = 'thornveil-conservatory'
export const SKIP_LABEL = 'Skip'
/** The short version fades up from the Atlas veil instead of popping in. */
const SHORT_FADE_IN_S = 0.4

function clockFor(mode: ThornveilEntryMode): Clock {
  // Still scene shows the opened gate with the garden behind it, just before the travel, without motion.
  if (mode === 'still') return { offset: BEATS.travel[0], frozen: true }
  return { offset: START_AT[mode], frozen: false }
}

/**
 * The Thornveil Conservatory's entry (the Crypt's lifecycle, drawn in the DOM). Decided once at
 * mount: the full cinematic on a first entry, the shorter "gate opens" version on repeat entries,
 * and an opacity-only view of the opened gate under Still scene or reduced motion. It runs inside
 * `RealmTransitionShell` over the realm's own stage: a black veil hides the garden until the gate
 * opens, and then the garden itself shows through the opening. The shell's listeners end it on
 * any key or press. The Skip button and the screen-reader line are portalled outside the shell's
 * `aria-hidden` layer. `entranceSeen` is written when a full cinematic ends or is skipped, while it
 * is still mounted; unmounting part-way writes nothing.
 */
export function ThornveilEntrance({ still, onDone }: RealmTransitionProps) {
  const { lite } = useRealmMotion()
  const [mode] = useState<ThornveilEntryMode>(() => decideThornveilEntry({ seen: useProgressStore.getState().entranceSeen[REALM], still }))
  const clock = clockFor(mode)
  const [caption, setCaption] = useState(mode === 'still' ? ENTRANCE_CAPTIONS.length - 1 : -1)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    const markSeen = () => {
      if (shouldMarkSeen(mode)) useProgressStore.getState().markEntranceSeen(REALM)
    }
    const end = () => {
      markSeen()
      done.current()
    }
    // The shell ends the entry on any key or press. These run first (registered first, same
    // target and phase), so a skip is recorded before the entry unmounts.
    window.addEventListener('keydown', markSeen, true)
    window.addEventListener('pointerdown', markSeen, true)
    const timers: ReturnType<typeof setTimeout>[] = [setTimeout(end, entryLengthMs(mode))]
    if (mode !== 'still') {
      const offset = START_AT[mode]
      ENTRANCE_CAPTIONS.forEach((c, i) => {
        if (c.at < offset) return
        timers.push(
          setTimeout(() => {
            setCaption(i)
          }, (c.at - offset) * 1000),
        )
      })
      // One soft cue as the gate opens; the opening itself is its visual counterpart.
      timers.push(
        setTimeout(() => {
          audioManager.playSfx('realm.reveal')
        }, (BEATS.open[0] - offset) * 1000),
      )
    }
    return () => {
      for (const t of timers) clearTimeout(t)
      window.removeEventListener('keydown', markSeen, true)
      window.removeEventListener('pointerdown', markSeen, true)
    }
  }, [mode])

  const line = caption >= 0 ? (ENTRANCE_CAPTIONS[caption]?.text ?? '') : ''
  const skip = () => {
    if (shouldMarkSeen(mode)) useProgressStore.getState().markEntranceSeen(REALM)
    done.current()
  }

  return (
    <div data-thornveil-entry={mode} className="absolute inset-0">
      {mode === 'still' ? <StillView clock={clock} lite={lite} /> : <MovingView mode={mode} clock={clock} lite={lite} />}
      {createPortal(
        <div data-thornveil-entrance-ui="" className="pointer-events-none fixed inset-0 z-top">
          <p role="status" aria-live="polite" data-thornveil-caption="" className="sr-only">
            {line}
          </p>
          {/* Below the realm toolbar row: once the gate opens, the shell's toolbar shows through. */}
          <button
            type="button"
            data-thornveil-skip=""
            onClick={skip}
            className="pointer-events-auto absolute right-space-4 top-[72px] flex min-h-touch-min min-w-touch-min items-center justify-center rounded-full border-2 border-moon-purple bg-night-elevated px-space-4 font-ui text-body-sm font-semibold text-parchment-light focus-visible:outline focus-visible:outline-4 focus-visible:outline-moon-purple-light"
          >
            {SKIP_LABEL}
          </button>
        </div>,
        document.body,
      )}
    </div>
  )
}

interface ViewProps {
  clock: Clock
  lite: boolean
}

/**
 * The full and short versions. The veil is black until the reveal beat, as the panels begin to
 * swing, then lifts; around the gate its black surround still covers the garden, so the garden is
 * seen only through the opening until the camera travels through it.
 */
function MovingView({ mode, clock, lite }: ViewProps & { mode: Exclude<ThornveilEntryMode, 'still'> }) {
  const veil = tween(clock, 'reveal', { opacity: 1 }, { opacity: 0 }, 'easeOut')
  const handoff = tween(clock, 'handoff', { opacity: 1 }, { opacity: 0 }, 'easeIn')
  return (
    <>
      <motion.div {...veil} data-thornveil-veil="" className="absolute inset-0" style={{ background: I.void }} />
      <motion.div className="absolute inset-0" initial={{ opacity: mode === 'short' ? 0 : 1 }} animate={{ opacity: 1 }} transition={{ duration: SHORT_FADE_IN_S, ease: 'easeOut' }}>
        <motion.div {...handoff} className="absolute inset-0">
          <GateCinematic clock={clock} lite={lite} />
        </motion.div>
      </motion.div>
    </>
  )
}

/** Still scene: the veil fades from black onto the opened gate and the garden, holds, then the gate fades away. Opacity only. */
function StillView({ clock, lite }: ViewProps) {
  const hold = 1 - STILL_FADE_S / STILL_S
  return (
    <>
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 1 }}
        animate={{ opacity: [1, 1, 0] }}
        transition={{ duration: STILL_S, times: [0, hold, 1], ease: 'easeInOut' }}
      >
        <GateCinematic clock={clock} lite={lite} />
      </motion.div>
      <motion.div
        data-thornveil-veil=""
        className="absolute inset-0"
        style={{ background: I.void }}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: STILL_FADE_S, ease: 'easeOut' }}
      />
    </>
  )
}
