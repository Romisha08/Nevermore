import type { CSSProperties } from 'react'

import { HEARTH_INK as I } from '../content/palette'

// Shared styling for the three Hollow Hearth close-ups (design §6.16–6.18). Meaning is always
// carried by words, faces and shapes, never by colour alone.

/** The close-up panel: it scrolls on very short stages instead of overflowing. */
export const BOARD_PANEL = 'flex max-h-full w-full max-w-5xl flex-col items-center gap-space-3 overflow-y-auto rounded-3xl border-2 px-space-4 py-space-4'

export const boardStyle: CSSProperties = {
  background: `linear-gradient(180deg, ${I.duskDeep} 0%, ${I.dusk} 60%, ${I.burgundy} 100%)`,
  borderColor: I.glow,
}

/** A scene drawing at the top of a board: wide, and never taller than about 40% of the stage. */
export const SCENE_CLASS = 'block h-auto max-h-[40vh] w-full'

/** A choice the child picks: 56 px, parchment text on night, a gold ring when chosen. */
export const CHOICE_CLASS =
  'relative flex min-h-touch-comfortable min-w-touch-comfortable flex-col items-center justify-center gap-space-1 rounded-2xl border-2 px-space-3 py-space-2 font-ui text-body-sm font-semibold text-parchment-light'

export function choiceStyle(chosen: boolean, highlight = false): CSSProperties {
  return {
    background: I.night,
    borderColor: chosen ? I.candle : highlight ? I.amberLight : I.glow,
    boxShadow: chosen ? `0 0 0 4px ${I.glow}` : highlight ? `0 0 0 3px ${I.amberLight}` : undefined,
  }
}

/** A gentle pulse for hint highlights (no motion under Still). */
export function pulse(still: boolean, on: boolean): CSSProperties | undefined {
  return on && !still ? { animation: 'realm-bob 0.6s ease-in-out 2 alternate' } : undefined
}

/** How long "Show me how" points at the pieces. */
export const DEMO_MS = 2400

/** How long a chosen kind response plays out before the round moves on. */
export const WATCH_MS = 1400

export const CAPTION_CLASS = 'min-h-[1.5em] text-center font-body text-body text-parchment-light'
