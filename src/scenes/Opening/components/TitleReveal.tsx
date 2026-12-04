import { motion, useReducedMotion } from 'framer-motion'

import { SUBTITLE_TEXT, TITLE_TEXT } from '../openingSequence'
import { SUBTITLE_DELAY_S, TITLE_FADE_S, TITLE_RISE_PX, TITLE_VIGNETTE } from '../stormConfig'

export interface TitleRevealProps {
  /** Reached through Skip: render the final state with no entry animation */
  skipped?: boolean
  className?: string
}

/** moon-purple (#9B6DFF) */
const TITLE_GLOW = '0 0 6px rgba(155, 109, 255, 0.55), 0 0 24px rgba(155, 109, 255, 0.45)'

/** A small raven perched on a crescent moon. Decorative only. */
function Crest() {
  return (
    <svg
      data-title-crest=""
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 64 44"
      width="56"
      height="38"
      className="mb-space-2"
    >
      {/* Crescent moon (moon-purple-light) */}
      <path d="M30 4 A18 18 0 1 0 30 40 A14 14 0 1 1 30 4 Z" fill="#C4A8FF" opacity="0.9" />
      {/* Raven on the moon's lower tip (night-deep, outlined so it reads on the dark vignette) */}
      <path
        d="M34 33 C35 27 40 24 45 25 L48 22 L50 23 L49 26 C52 28 53 32 50 35 L56 39 L48 38 C44 40 38 39 34 37 Z"
        fill="#0D0A1A"
        stroke="#C4A8FF"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="47" cy="25.5" r="0.9" fill="#FFCF7A" />
    </svg>
  )
}

/**
 * "NEVERMORE" and the society's name (design §6.7). Real text, so screen
 * readers read it. The heading rises 12 px and fades in over 1.2 s; the
 * subtitle follows 0.6 s later. Reduced motion: fades only. After Skip: final
 * state immediately.
 */
export function TitleReveal({ skipped = false, className = '' }: TitleRevealProps) {
  const reduceMotion = useReducedMotion() ?? false
  const fade = skipped ? { duration: 0 } : { duration: TITLE_FADE_S, ease: 'easeOut' as const }

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* Dark vignette behind the title area, so the text keeps its contrast during lightning */}
      <motion.div
        data-title-vignette=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-50vw] -top-[20vh] bottom-[-8vh]"
        style={{ background: TITLE_VIGNETTE }}
        initial={skipped ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={fade}
      />

      <motion.div
        data-title-heading=""
        className="relative flex flex-col items-center"
        initial={skipped ? false : reduceMotion ? { opacity: 0 } : { opacity: 0, y: TITLE_RISE_PX }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={fade}
      >
        <Crest />
        <h1
          className="font-display text-[clamp(2.5rem,11vw,4.5rem)] leading-none tracking-[0.2em] text-parchment-light"
          style={{ textShadow: TITLE_GLOW, marginRight: '-0.2em' }}
        >
          {TITLE_TEXT}
        </h1>
      </motion.div>

      <motion.p
        data-title-subtitle=""
        className="relative mt-space-3 text-center font-body text-[clamp(1.125rem,4.5vw,1.5rem)] text-moon-purple-light"
        initial={skipped ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={skipped ? { duration: 0 } : { ...fade, delay: SUBTITLE_DELAY_S }}
      >
        {SUBTITLE_TEXT}
      </motion.p>
    </div>
  )
}
