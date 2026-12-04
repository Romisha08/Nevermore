import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

import { Button } from '@ui/Button'
import { DialogBox } from '@ui/DialogBox'
import { Morrow } from '@ui/Morrow'
import type { MorrowMood } from '@ui/Morrow'
import { Transition } from '@ui/Transition'
import { useAudio } from '@/hooks/useAudio'
import { useProgress } from '@/hooks/useProgress'
import { useSceneSequence } from '@/hooks/useSceneSequence'
import { useSoundscape } from '@/hooks/useSoundscape'

import { SocietyHall } from './components/SocietyHall'
import { HALL_SOUNDSCAPE } from './intro.audio'
import { INTRO_BEATS, LEAVE_FADE_MS, SPEAKING_MS } from './introSequence'
import type { IntroPhase } from './introSequence'
import { MORROW_DIALOGUE } from './morrowDialogue'

const LAST_LINE = MORROW_DIALOGUE.length - 1
/** Morrow's swirl in from the right (design §2.3). */
const ARRIVE_S = 1

/**
 * Meet Morrow at `/intro` (design §2.3, §7). The hall fades in, Morrow swirls
 * in at 0.8 s and the first line appears at 2 s. After that the child moves
 * through the lines with "Next": nothing advances on a timer (REQ-O05-04).
 */
export function SocietyIntroScene() {
  const navigate = useNavigate()
  const { playSfx } = useAudio()
  const { markOpeningSeen } = useProgress()
  const reduceMotion = useReducedMotion() ?? false

  const { phase, elapsedPhases, start, skipTo } = useSceneSequence<IntroPhase>('arrive', INTRO_BEATS)
  const [line, setLine] = useState(0)
  const [mood, setMood] = useState<MorrowMood>('idle')
  const [leaving, setLeaving] = useState(false)

  const actionRef = useRef<HTMLButtonElement>(null)
  const moodTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const leavingRef = useRef(false)

  // The hall soundscape: claiming it crossfades from the storm (design §5.3).
  useSoundscape(HALL_SOUNDSCAPE)

  useEffect(() => {
    start()
  }, [start])

  const morrowHere = elapsedPhases.has('morrow')
  const talking = elapsedPhases.has('dialogue')
  const onLastLine = talking && line === LAST_LINE

  // Morrow's chime as Morrow arrives.
  useEffect(() => {
    if (phase === 'morrow') playSfx('character.morrow-speak')
  }, [phase, playSfx])

  // Every new line: Morrow's chime and a speaking bob. (The text fade is CSS, below.)
  useEffect(() => {
    if (!talking) return
    playSfx('character.morrow-speak')
    setMood((current) => (current === 'happy' ? current : 'speaking'))
    clearTimeout(moodTimer.current)
    moodTimer.current = setTimeout(() => {
      setMood((current) => (current === 'speaking' ? 'idle' : current))
    }, SPEAKING_MS)
  }, [talking, line, playSfx])

  // "Begin Adventure" receives focus on the last line (REQ-O06-01).
  useEffect(() => {
    if (onLastLine) actionRef.current?.focus()
  }, [onLastLine])

  useEffect(
    () => () => {
      clearTimeout(moodTimer.current)
      clearTimeout(leaveTimer.current)
    },
    [],
  )

  function handleNext() {
    setLine((current) => Math.min(current + 1, LAST_LINE))
  }

  function handleSkip() {
    skipTo('dialogue')
    setLine(LAST_LINE)
  }

  function handleBegin() {
    if (leavingRef.current) return
    leavingRef.current = true
    // The Button has already played the flourish (ui.begin-adventure).
    setMood('happy')
    markOpeningSeen()
    setLeaving(true)
    leaveTimer.current = setTimeout(() => {
      void navigate('/atlas')
    }, LEAVE_FADE_MS)
  }

  return (
    <Transition>
      <main className="relative h-dvh w-full overflow-hidden bg-night-mid">
        <SocietyHall />

        {!onLastLine && !leaving && (
          <div className="absolute right-space-4 top-space-4 z-raised">
            <Button label="Skip" variant="ghost" onClick={handleSkip} />
          </div>
        )}

        {/*
          Morrow and the dialogue are one conversation group.
          Landscape: the group is centred, Morrow on the left, the dialogue on the right, 60 px apart,
          with the dialogue box level with Morrow's face. Morrow's box scales with the viewport height
          (--morrow-size: 140–300 px); the character fills about 93% of its square canvas.
          Portrait: Morrow on top, the dialogue below.
        */}
        <div
          data-intro-layout=""
          className={[
            'absolute inset-0 z-raised flex items-center gap-space-5 px-space-5',
            'portrait:flex-col portrait:justify-start portrait:pt-[12vh]',
            'landscape:flex-row landscape:items-start landscape:justify-center landscape:gap-[60px] landscape:px-[6vw]',
            'landscape:pt-[calc((100dvh_-_var(--morrow-size))_/_2)] landscape:[--morrow-size:clamp(140px,37vh,300px)]',
          ].join(' ')}
        >
          {/* The area keeps Morrow's size before Morrow arrives, so the group never shifts. */}
          <div
            data-morrow-area=""
            className={[
              'flex shrink-0 justify-center',
              'portrait:h-[22vh] portrait:w-full',
              'landscape:h-[var(--morrow-size)] landscape:w-[var(--morrow-size)]',
              // The square canvas has about 17% transparent space on each side of the character.
              // Negative margins cancel it, so the 60 px gap and the centring follow the visible character.
              'landscape:mx-[calc(var(--morrow-size)_*_-0.17)]',
            ].join(' ')}
          >
            {morrowHere && (
              <motion.div
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 120, rotate: 14, scale: 0.85 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0, rotate: 0, scale: 1 }}
                transition={{ duration: ARRIVE_S, ease: 'easeOut' }}
              >
                <Morrow
                  mood={mood}
                  className="portrait:!h-[22vh] portrait:!w-[22vh] landscape:!h-[var(--morrow-size)] landscape:!w-[var(--morrow-size)]"
                />
              </motion.div>
            )}
          </div>

          <div
            data-dialogue-area=""
            className={[
              'flex w-full max-w-[560px] flex-col gap-space-4 portrait:items-stretch',
              // Landscape: up to 560 px wide; the box's middle (about 52 px down) sits at Morrow's face (46% of the box).
              'landscape:w-auto landscape:min-w-0 landscape:flex-1 landscape:items-end',
              'landscape:mt-[max(0px,calc(var(--morrow-size)_*_0.46_-_52px))]',
            ].join(' ')}
          >
            {/* Mounted from the start, so its live region announces the first line (REQ-O05-05). */}
            {/* Each new line fades in over 250 ms: alternating two identical CSS keyframes restarts the fade. */}
            <div
              data-dialogue-text=""
              className={`w-full ${talking ? (line % 2 === 0 ? 'animate-line-fade-a' : 'animate-line-fade-b') : 'opacity-0'}`}
            >
              <DialogBox text={talking ? MORROW_DIALOGUE[line].text : ''} speakerName="Morrow" />
            </div>
            {talking && (
              <Button
                ref={actionRef}
                label={onLastLine ? 'Begin Adventure' : 'Next →'}
                variant="primary"
                sfxEvent={onLastLine ? 'ui.begin-adventure' : 'ui.button-click'}
                disabled={leaving}
                onClick={onLastLine ? handleBegin : handleNext}
                className="min-h-touch-comfortable text-heading"
              />
            )}
          </div>
        </div>

        {/* "Begin Adventure": the hall fades to night (opacity only), then the Atlas opens. */}
        {leaving && (
          <motion.div
            aria-hidden="true"
            data-leave-fade=""
            className="pointer-events-none absolute inset-0 z-overlay bg-night-deep"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: LEAVE_FADE_MS / 1000, ease: 'easeInOut' }}
          />
        )}
      </main>
    </Transition>
  )
}
