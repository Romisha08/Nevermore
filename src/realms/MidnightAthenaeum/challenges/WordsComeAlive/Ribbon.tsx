import type { CSSProperties, PointerEvent } from 'react'

import { DemoBadge } from '../../components/BoardBits'
import { ATH_INK as I } from '../../content/palette'
import { Picture } from '../../content/pictures/Picture'

type DragHandlers = Record<'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel', (e: PointerEvent<HTMLElement>) => void>

export interface WordRibbonProps {
  word: string
  held: boolean
  /** Hint step 2: the first letter glows. */
  firstLetterGlow: boolean
  still: boolean
  demo: boolean
  handlers: DragHandlers
  onClick: () => void
}

/**
 * The glowing word on its ribbon: the piece the child moves. The word is real
 * text, large and rounded; the ribbon tails are decoration.
 */
export function WordRibbon({ word, held, firstLetterGlow, still, demo, handlers, onClick }: WordRibbonProps) {
  return (
    <div className="relative">
      <button
        type="button"
        data-piece="ribbon"
        data-held={String(held)}
        aria-pressed={held}
        aria-label={held ? `The word ${word}, holding` : `The word ${word}`}
        onClick={onClick}
        {...handlers}
        className="relative flex min-h-touch-comfortable min-w-touch-comfortable touch-none items-center rounded-full border-2 px-space-6 py-space-2"
      >
        {/* The drag moves the button; the gentle bob lives on the inside, so they never fight. */}
        <span className={`flex items-center gap-space-2 ${held || still ? '' : 'animate-realm-bob'}`} style={{ '--bob': '-4px' } as CSSProperties}>
          <RibbonTail side="left" />
          <span data-word="" className="font-ui text-display font-extrabold tracking-widest" style={{ color: I.paper, textShadow: `0 0 10px ${I.seaGlass}` }}>
            <span data-first-letter="" style={firstLetterGlow ? { color: I.amberLight, textShadow: `0 0 12px ${I.amberLight}` } : undefined}>
              {word[0]}
            </span>
            {word.slice(1)}
          </span>
          <RibbonTail side="right" />
        </span>
      </button>
      {demo ? <DemoBadge step={1} /> : null}
    </div>
  )
}

function RibbonTail({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'left' ? 'scale(-1 1) translate(-24 0)' : undefined
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`absolute top-1/2 h-8 w-8 -translate-y-1/2 ${side === 'left' ? '-left-6' : '-right-6'}`}>
      <path d="M2 6 H22 L16 12 L22 18 H2 Z" fill={I.teal} stroke={I.seaGlass} strokeWidth="1.4" transform={flip} />
    </svg>
  )
}

/** The woken pictures, glowing in a row above the desk. Decorative. */
export function AliveRow({ pictures, still }: { pictures: readonly string[]; still: boolean }) {
  return (
    <div aria-hidden="true" data-alive-row={pictures.length} className="flex h-12 items-end justify-center gap-space-3">
      {pictures.map((p, i) => (
        <span
          key={`alive-${p}-${String(i)}`}
          className={still ? 'block' : 'animate-realm-bob-slow block'}
          style={{ '--bob': '-6px', animationDelay: `${String(-i * 1.3)}s`, filter: `drop-shadow(0 0 6px ${I.seaGlass})` } as CSSProperties}
        >
          <Picture name={p} size={40} />
        </span>
      ))}
    </div>
  )
}
