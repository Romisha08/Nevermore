import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { audioManager } from '@core/audio'
import type { RealmTransitionProps } from '@core/realm/types'
import type { SfxHandle } from '@core/types/audio'

import { decidePress } from '../entrance/dismissal'
import { DISMISS_FADE_S, ENTRANCE_CAPTIONS, FULL_S, SCENE_LABEL, SOUND_CUES, decideHearthEntry, entranceLuma, entryLengthMs, stillLuma } from '../entrance/entranceTimeline'
import type { HearthEntryMode } from '../entrance/entranceTimeline'
import { hearthArrival } from './arrival'
import { LanternCinematic, LanternStill } from './entrance/LanternCinematic'

const SKIP = 'Skip'
const SKIP_SELECTOR = '[data-hh-skip]'
const LAST_CAPTION = ENTRANCE_CAPTIONS.length - 1

/**
 * The Hollow Hearth's entry, "The Awakening Lanterns" (entrance spec revision 4, approved). It
 * plays in full on every entry, refresh and direct visit, and never reads or writes
 * `entranceSeen`. Under Still scene (which includes reduced motion) it is the 1.8 s static fade.
 *
 * It runs inside `RealmTransitionShell`. Its capture listeners on `window` are registered before
 * the shell's (a child's effects run first), and they stop every press from reaching the shell,
 * so this component alone decides when the entry ends: Skip and Escape at once, Tab never, the
 * first press only unlocks audio, and stray presses in the first 0.8 s are ignored. Dismissal
 * stops every entrance sound at once and hands over through a 0.4 s fade and the hub's dim veil.
 */
export function HearthEntrance({ still, onDone }: RealmTransitionProps) {
  const [mode] = useState<HearthEntryMode>(() => decideHearthEntry(still))
  const [caption, setCaption] = useState(mode === 'still' ? LAST_CAPTION : -1)
  const [leaving, setLeaving] = useState(false)
  const done = useRef(onDone)
  done.current = onDone
  const dismissRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    hearthArrival.cover()
    const mountedAt = performance.now()
    let startedAt: number | null = null
    let ended = false
    const sounds = new Set<SfxHandle>()
    const timers: ReturnType<typeof setTimeout>[] = []
    const elapsedS = () => (performance.now() - (startedAt ?? mountedAt)) / 1000
    const stopEverything = () => {
      for (const t of timers) clearTimeout(t)
      timers.length = 0
      for (const handle of sounds) handle.stop()
      sounds.clear()
    }
    const lumaNow = () => (mode === 'still' ? stillLuma(elapsedS()) : entranceLuma(elapsedS()))
    const finish = () => {
      if (ended) return
      ended = true
      stopEverything()
      hearthArrival.arrive(mode === 'still' ? stillLuma(FULL_S) : entranceLuma(FULL_S))
      done.current()
    }
    const dismiss = () => {
      if (ended) return
      ended = true
      stopEverything()
      // The hub's dim veil starts at this frame's brightness, so nothing jumps (§5.2).
      hearthArrival.arrive(lumaNow())
      if (mode === 'still') {
        done.current()
        return
      }
      setLeaving(true)
      timers.push(
        setTimeout(() => {
          done.current()
        }, DISMISS_FADE_S * 1000),
      )
    }
    dismissRef.current = dismiss

    const onPress = (e: Event) => {
      if (mode === 'still') return // Still scene keeps the shell's plain "any press ends it".
      const target = e.target instanceof Element ? e.target : null
      const action = decidePress({
        kind: e instanceof KeyboardEvent ? 'key' : 'pointer',
        key: e instanceof KeyboardEvent ? e.key : undefined,
        onSkip: target !== null && target.closest(SKIP_SELECTOR) !== null,
        elapsedMs: performance.now() - mountedAt,
        audioLocked: !audioManager.isUnlocked(),
      })
      // The shell's listener never sees a press while the cinematic plays.
      e.stopImmediatePropagation()
      if (action === 'unlock') audioManager.unlock()
      else if (action === 'dismiss') dismiss()
    }
    window.addEventListener('keydown', onPress, true)
    window.addEventListener('pointerdown', onPress, true)

    const schedule = () => {
      startedAt = performance.now()
      timers.push(setTimeout(finish, entryLengthMs(mode)))
      if (mode === 'still') return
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
            if (!ended) sounds.add(audioManager.playSfxHandle(cue.event))
          }, cue.at * 1000),
        )
      }
    }
    // Framer Motion starts the drawn beats on the first frame after mount, so the captions, sounds
    // and end start on that frame too (the Atelier lesson). The shell's 15 s cap runs from mount.
    const firstFrame = requestAnimationFrame(schedule)
    return () => {
      cancelAnimationFrame(firstFrame)
      window.removeEventListener('keydown', onPress, true)
      window.removeEventListener('pointerdown', onPress, true)
      // Leaving the kingdom, a route change, the shell's cap and the natural end all unmount it.
      stopEverything()
      if (!ended) hearthArrival.arrive(lumaNow())
      ended = true
    }
  }, [mode])

  const line = caption >= 0 ? ENTRANCE_CAPTIONS[caption].text : ''
  return (
    <div data-hh-entry={mode} data-hh-leaving={String(leaving)} className="absolute inset-0">
      {mode === 'still' ? <LanternStill /> : <LanternCinematic leaving={leaving} />}
      {createPortal(
        <div data-hh-entrance-ui="" className="pointer-events-none fixed inset-0 z-top">
          <p data-hh-scene-label="" className="sr-only">
            {SCENE_LABEL}
          </p>
          <p role="status" aria-live="polite" data-hh-caption="" className="sr-only">
            {line}
          </p>
          {/* Below the realm toolbar row: once the light fills the frame the toolbar shows through. */}
          <button
            type="button"
            data-hh-skip=""
            onClick={() => {
              dismissRef.current()
            }}
            className="pointer-events-auto absolute right-space-4 top-[72px] flex min-h-touch-min min-w-touch-min items-center justify-center rounded-full border-2 border-moon-purple bg-night-elevated px-space-4 font-ui text-body-sm font-semibold text-parchment-light focus-visible:outline focus-visible:outline-4 focus-visible:outline-moon-purple-light"
          >
            {SKIP}
          </button>
        </div>,
        document.body,
      )}
    </div>
  )
}
