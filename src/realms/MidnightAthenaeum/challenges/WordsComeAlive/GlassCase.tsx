import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'

import { ATH_INK as I } from '../../content/palette'
import { lettersOf } from '../../content/pictures/library'
import { Picture } from '../../content/pictures/Picture'
import { ALIVE_CLASS } from './content'
import type { AliveKind } from './content'

export interface GlassCaseProps {
  picture: string
  label: string
  /** How it moves once woken, or null while asleep. */
  awake: AliveKind | null
  /** The word's letters, which swirl round the picture as it wakes. */
  letters: string | null
  /** Changes on every "not me": the case sways once. */
  sleepy: number
  hint: boolean
  still: boolean
  onOffer: () => void
}

/**
 * A little illustrated thing asleep under a glass dome on the reading desk.
 * A real button (and a drop place for the word ribbon), named by its picture.
 */
export function GlassCase({ picture, label, awake, letters, sleepy, hint, still, onOffer }: GlassCaseProps) {
  const sway: CSSProperties | undefined = sleepy > 0 && !still ? { animation: 'realm-sway 400ms ease-in-out 2 alternate', '--sway': '4deg', transformOrigin: '50% 100%' } as CSSProperties : undefined
  return (
    <button
      type="button"
      data-drop-slot={`case-${picture}`}
      data-case={picture}
      data-hint={String(hint)}
      data-alive={String(awake !== null)}
      aria-label={awake ? `${label}, awake` : label}
      onClick={onOffer}
      className="relative flex h-[8.5rem] w-[7.5rem] min-h-touch-min min-w-touch-min flex-col items-center justify-end rounded-t-[3.5rem] rounded-b-xl border-2 pb-space-2"
    >
      {/* The glass dome's shine */}
      <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-12 w-3 rounded-full" style={{ background: I.ghost, opacity: 0.18 }} />
      <span key={`sleepy-${String(sleepy)}`} aria-hidden="true" className="relative" style={sway}>
        <span className={awake && !still ? `${ALIVE_CLASS[awake]} block` : 'block'} style={{ '--bob': '-8px', '--sway': '6deg', opacity: awake ? 1 : 0.7 } as CSSProperties}>
          <Picture name={picture} size={76} />
        </span>
        {awake === null ? <SleepMarks /> : null}
      </span>
      {/* The wooden base */}
      <span aria-hidden="true" className="mt-space-1 h-2 w-full rounded-full" style={{ background: I.woodLight }} />
      {letters ? <LetterSwirl letters={letters} still={still} /> : null}
    </button>
  )
}

/** Small "z z" marks: this picture is still asleep. Shape and the button name carry it. */
function SleepMarks() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute -right-3 -top-3 h-6 w-6">
      <path d="M4 6 h6 l-6 6 h6 M14 2 h5 l-5 5 h5" fill="none" stroke={I.moon} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

/** The word's letters peel off the ribbon and circle the woken picture. */
function LetterSwirl({ letters, still }: { letters: string; still: boolean }) {
  const chars = lettersOf(letters)
  return (
    <span aria-hidden="true" data-letter-swirl="" className="pointer-events-none absolute inset-0">
      {chars.map((c, i) => {
        const angle = (i / chars.length) * Math.PI * 2 - Math.PI / 2
        return (
          <motion.span
            key={`swirl-${String(i)}`}
            className="absolute left-1/2 top-1/2 font-ui text-body font-extrabold"
            style={{ color: I.amberLight, textShadow: `0 0 6px ${I.glow}` }}
            initial={{ x: 0, y: -80, opacity: 0 }}
            animate={{ x: Math.cos(angle) * 58 - 6, y: Math.sin(angle) * 58 - 10, opacity: 1 }}
            transition={{ duration: still ? 0 : 0.7, delay: still ? 0 : i * 0.06, ease: 'easeOut' }}
          >
            {c}
          </motion.span>
        )
      })}
    </span>
  )
}
