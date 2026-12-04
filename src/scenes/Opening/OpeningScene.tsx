import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

import { Button } from '@ui/Button'
import { Transition } from '@ui/Transition'
import { useAudio } from '@/hooks/useAudio'
import { useProgress } from '@/hooks/useProgress'
import { useSceneSequence } from '@/hooks/useSceneSequence'
import { useSoundscape } from '@/hooks/useSoundscape'

import { EntryLantern } from './components/EntryLantern'
import { Fireflies } from './components/Fireflies'
import { Fog } from './components/Fog'
import { LanternGathering } from './components/LanternGathering'
import { Lightning } from './components/Lightning'
import { MagicWisps } from './components/MagicWisps'
import { Rain } from './components/Rain'
import { StormBackdrop } from './components/StormBackdrop'
import { TitleReveal } from './components/TitleReveal'
import { STORM_SOUNDSCAPE_FULL, STORM_SOUNDSCAPE_START } from './opening.audio'
import {
  DOORS_ANNOUNCEMENT,
  OPENING_BEATS,
  SKIP_AVAILABLE_AT_MS,
  TITLE_ANNOUNCEMENT,
} from './openingSequence'
import type { OpeningPhase } from './openingSequence'
import { READY_FADE_S } from './stormConfig'
import { useThunder } from './useThunder'

/**
 * The storm opening at `/` (design §2.1, §6). A timed sequence of beats:
 * entry → storm → approach → doors → title → ready. Every beat has a visual
 * cue, so the scene works muted or with audio still locked.
 */
export function OpeningScene() {
  const navigate = useNavigate()
  const { unlock, playSfx } = useAudio()
  const { hasSeenOpening } = useProgress()
  const reduceMotion = useReducedMotion() ?? false

  const sequence = useSceneSequence<OpeningPhase>('entry', OPENING_BEATS)
  const { phase, elapsedPhases, started } = sequence
  const reached = (p: OpeningPhase) => elapsedPhases.has(p)

  const [skipped, setSkipped] = useState(false)
  const [skipAvailable, setSkipAvailable] = useState(false)
  const enterRef = useRef<HTMLButtonElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  /** The lantern's centre while the tap gathering plays, or null */
  const [gathering, setGathering] = useState<{ x: number; y: number } | null>(null)

  // Sound: rain and the ambience bed from the tap; wind joins at `approach`.
  useSoundscape(reached('approach') ? STORM_SOUNDSCAPE_FULL : STORM_SOUNDSCAPE_START, { active: started })
  const thunder = useThunder(started, reduceMotion)

  // Skip appears 2 s after the tap.
  useEffect(() => {
    if (!started) return
    const timer = setTimeout(() => {
      setSkipAvailable(true)
    }, SKIP_AVAILABLE_AT_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [started])

  // One-shot sounds for the door and title beats. Skip jumps past both.
  useEffect(() => {
    if (skipped) return
    if (phase === 'doors') playSfx('opening.door-open')
    if (phase === 'title') playSfx('opening.title-reveal')
  }, [phase, skipped, playSfx])

  // Move focus to "Enter the Society" when it appears (REQ-O03-04).
  useEffect(() => {
    if (phase === 'ready') enterRef.current?.focus()
  }, [phase])

  // The lantern tap: fireflies gather and wisps swirl around the lantern.
  // Purely visual and runs alongside the flare; the sequence timing is unchanged.
  function handleLanternActivate(lanternBox: DOMRect) {
    const scene = mainRef.current?.getBoundingClientRect()
    setGathering({
      x: lanternBox.left + lanternBox.width / 2 - (scene?.left ?? 0),
      y: lanternBox.top + lanternBox.height / 2 - (scene?.top ?? 0),
    })
  }

  function handleEnter() {
    // The tap itself already unlocked audio (document listener in audioManager);
    // calling unlock() again is harmless and keeps the order explicit.
    unlock()
    sequence.start()
  }

  function handleSkip() {
    setSkipped(true)
    sequence.skipTo('ready')
  }

  const announcement = reached('title') ? TITLE_ANNOUNCEMENT : reached('doors') ? DOORS_ANNOUNCEMENT : ''

  return (
    <Transition>
      <main ref={mainRef} className="relative h-dvh w-full overflow-hidden bg-night-deep">
        {/* The lantern-tap gathering: behind the lantern (z 5 < z-raised), above the backdrop. Not focusable. */}
        {gathering && (
          <LanternGathering
            x={gathering.x}
            y={gathering.y}
            onDone={() => {
              setGathering(null)
            }}
          />
        )}

        {/* Entry: the lantern is the first focusable element (REQ-O01-04) */}
        {!started && (
          <div className="absolute inset-x-0 bottom-[8vh] z-raised flex flex-col items-center gap-space-5 px-space-5">
            <EntryLantern returning={hasSeenOpening} onEnter={handleEnter} onActivate={handleLanternActivate} />
            {hasSeenOpening && (
              <Button
                label="Continue to the Atlas"
                variant="secondary"
                onClick={() => {
                  void navigate('/atlas')
                }}
              />
            )}
          </div>
        )}

        {skipAvailable && phase !== 'ready' && (
          <motion.div
            className="absolute right-space-4 top-space-4 z-raised"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <Button label="Skip" variant="ghost" onClick={handleSkip} />
          </motion.div>
        )}

        {reached('title') && (
          <TitleReveal skipped={skipped} className="absolute inset-x-0 top-[7vh] z-raised px-space-4" />
        )}

        {phase === 'ready' && (
          <motion.div
            className="absolute inset-x-0 bottom-[10vh] z-raised flex justify-center px-space-5"
            initial={skipped ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={skipped ? { duration: 0 } : { duration: READY_FADE_S, ease: 'easeOut' }}
          >
            <Button
              ref={enterRef}
              label="Enter the Society"
              variant="primary"
              className="min-h-touch-comfortable text-heading"
              onClick={() => {
                void navigate('/intro')
              }}
            />
          </motion.div>
        )}

        {/* Screen readers hear the door and title beats (design §6.8) */}
        <p className="sr-only" aria-live="polite" data-testid="opening-announcer">
          {announcement}
        </p>

        <div className="absolute inset-0 z-base">
          <StormBackdrop
            approaching={reached('approach')}
            doorsOpen={reached('doors')}
            instant={skipped}
            lightning={
              <Lightning strikeKey={thunder.strikeKey} stormTint={thunder.stormTint} reducedMotion={reduceMotion} />
            }
            fog={<Fog />}
            rain={<Rain />}
            magicBack={
              <>
                <MagicWisps layer="back" />
                <Fireflies layer="back" />
              </>
            }
            magicFront={
              <>
                <MagicWisps layer="front" />
                <Fireflies layer="front" />
              </>
            }
          />
        </div>
      </main>
    </Transition>
  )
}
