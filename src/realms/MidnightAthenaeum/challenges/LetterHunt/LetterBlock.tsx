import type { CSSProperties } from 'react'

import type { DetailLevel } from '@core/realm/types'
import { Cuboid } from '@ui/Cuboid'

import { ATH_INK as I } from '../../content/palette'

export interface LetterBlockProps {
  letter: string
  detail: DetailLevel
  still: boolean
  /** Blocks bob gently in place while they wait (design §6.4). */
  bobDelay?: number
}

const FACES = { front: I.paper, top: I.paperMid, side: I.paperDark }

/**
 * A wooden alphabet block: a 3D cube showing the capital with a small
 * lowercase beneath, in a clear rounded face. Decorative: the piece button
 * around it says "Letter T".
 */
export function LetterBlock({ letter, detail, still, bobDelay = 0 }: LetterBlockProps) {
  const bob = !still && detail === 'full'
  return (
    <span
      aria-hidden="true"
      data-letter-block={letter}
      className={bob ? 'animate-realm-bob block' : 'block'}
      style={{ '--bob': '-4px', animationDelay: `${String(-bobDelay)}s` } as CSSProperties}
    >
      <Cuboid width={50} height={50} depth={18} faces={FACES} detail={detail} still={still}>
        <LetterFace letter={letter} />
      </Cuboid>
    </span>
  )
}

/** The letter itself in the rounded UI font, on a face at least 48 px wide. */
export function LetterFace({ letter, glow = false }: { letter: string; glow?: boolean }) {
  return (
    <span className="flex flex-col items-center leading-none" style={{ color: I.ink }}>
      <span className="font-ui text-heading font-extrabold" style={glow ? { textShadow: `0 0 8px ${I.amberLight}` } : undefined}>
        {letter}
      </span>
      <span className="font-ui text-body-sm font-bold" style={{ color: I.burgundy }}>
        {letter.toLowerCase()}
      </span>
    </span>
  )
}

/** A letter already printed in the book: a flat gold-edged tile. */
export function PrintedLetter({ letter, lit }: { letter: string; lit: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-printed={letter}
      data-lit={String(lit)}
      className="flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-lg border-2"
      style={{ background: I.paper, borderColor: lit ? I.amberLight : I.gold, boxShadow: lit ? `0 0 14px ${I.amberLight}` : undefined }}
    >
      <LetterFace letter={letter} glow={lit} />
    </span>
  )
}
