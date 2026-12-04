import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

import { audioManager } from '@core/audio'
import { useRealmMotion } from '@core/realm/hooks/useRealmMotion'
import type { RealmTransitionProps } from '@core/realm/types'
import type { SfxHandle } from '@core/types/audio'

import { ATELIER_INK as I } from '../content/palette'
import { decideAtelierEntry, ENTRANCE_CAPTIONS, entryLengthMs, SOUND_CUES, STILL_S, WELCOME_LINE } from '../entrance/entranceTimeline'
import type { AtelierEntryMode } from '../entrance/entranceTimeline'
import { LivingBrushes } from './entrance/LivingBrushes'
import '../atelier.css'

export const SKIP_LABEL = 'Skip'

/**
 * The Peculiar Atelier's entry (Spec 04 PA1, design §5.5.1), on the shell's transition contract.
 * Decided once at mount: "The Living Brushes" from the beginning on every entry (first visit,
 * return and page refresh alike; the shell mounts this on each entry), or a 0.4 s opacity fade
 * under Still scene or reduced motion. `entranceSeen` is neither read nor written here.
 *
 * It runs inside `RealmTransitionShell`, whose listeners end it on any key or press. The Skip
 * button and the screen-reader line are portalled outside the shell's `aria-hidden` layer.
 * Every entrance sound is started with `playSfxHandle` and stopped at once on Skip, an ending
 * key or press, leaving the kingdom, or unmount; a remount starts a fresh schedule and the
 * previous mount's timers and sounds are already cleared, so nothing plays twice.
 */
export function AtelierEntrance({ still, onDone }: RealmTransitionProps) {
  const { lite } = useRealmMotion()
  const [mode] = useState<AtelierEntryMode>(() => decideAtelierEntry({ still }))
  const [caption, setCaption] = useState(mode === 'full' ? -1 : 0)
  const done = useRef(onDone)
  done.current = onDone
  const sounds = useRef(new Set<SfxHandle>())

  useEffect(() => {
    const playing = sounds.current
    const stopSounds = () => {
      for (const handle of playing) handle.stop()
      playing.clear()
    }
    // The shell ends the entry on any key or press. This runs first (registered first, same
    // target and phase), so the sound stops before the entry unmounts.
    const interrupted = () => {
      stopSounds()
    }
    const end = () => {
      done.current()
    }
    window.addEventListener('keydown', interrupted, true)
    window.addEventListener('pointerdown', interrupted, true)
    const timers: ReturnType<typeof setTimeout>[] = []
    const schedule = () => {
      timers.push(setTimeout(end, entryLengthMs(mode)))
      if (mode !== 'full') return
      ENTRANCE_CAPTIONS.forEach((c, i) => {
        timers.push(
          setTimeout(() => {
            setCaption(i)
          }, c.at * 1000),
        )
      })
      for (const cue of SOUND_CUES) {
        timers.push(
          setTimeout(() => {
            playing.add(audioManager.playSfxHandle(cue.event))
          }, cue.at * 1000),
        )
      }
    }
    // Framer Motion starts the drawn beats on the first frame after mount. When that first frame
    // is slow (about 0.5 s on the dev server), timers started at mount ran ahead of the picture
    // and ended the entrance mid-travel. Starting the captions, sounds and end on that same frame
    // keeps them in step with what is drawn. The shell's 7.5 s cap still runs from mount.
    const firstFrame = requestAnimationFrame(schedule)
    return () => {
      cancelAnimationFrame(firstFrame)
      for (const t of timers) clearTimeout(t)
      window.removeEventListener('keydown', interrupted, true)
      window.removeEventListener('pointerdown', interrupted, true)
      // Leaving the kingdom, skipping and the natural end all unmount the entrance.
      stopSounds()
    }
  }, [mode])

  const line = mode === 'full' ? (caption >= 0 ? (ENTRANCE_CAPTIONS[caption]?.text ?? '') : '') : WELCOME_LINE
  const skip = () => {
    for (const handle of sounds.current) handle.stop()
    sounds.current.clear()
    done.current()
  }

  return (
    <div data-atelier-entry={mode} className="absolute inset-0">
      {mode === 'full' ? <LivingBrushes lite={lite} /> : null}
      {mode === 'still' ? (
        <motion.div
          data-atelier-still=""
          className="absolute inset-0"
          style={{ background: I.void }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: STILL_S, ease: 'easeOut' }}
        />
      ) : null}
      {createPortal(
        <div data-atelier-entrance-ui="" className="pointer-events-none fixed inset-0 z-top">
          <p role="status" aria-live="polite" data-atelier-caption="" className="sr-only">
            {line}
          </p>
          <button
            type="button"
            data-atelier-skip=""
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
