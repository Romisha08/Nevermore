import type { CSSProperties } from 'react'

import { THORNVEIL_INK as I } from '../content/palette'

// Shared styling for the three Thornveil close-ups (design §6.10–6.12). Each board is a scene of
// its own destination; meaning is always carried by shape, words and position, never by colour.

/** The close-up panel: it scrolls on very short stages instead of overflowing. */
export const BOARD_PANEL = 'flex max-h-full w-full max-w-5xl flex-col items-center gap-space-3 overflow-y-auto rounded-3xl border-2 px-space-4 py-space-4'

export const boardStyle: CSSProperties = {
  background: `linear-gradient(180deg, ${I.skyDeep} 0%, ${I.forestDeep} 55%, ${I.tealDeep} 100%)`,
  borderColor: I.gold,
}

/** A scene drawing at the top of a board: wide, and never taller than about half the stage. */
export const SCENE_CLASS = 'block h-auto max-h-[46vh] w-full'

/** A choice the child picks: 56 px, parchment text on night, a gold ring when held. */
export const CHOICE_CLASS =
  'relative flex min-h-touch-comfortable min-w-touch-comfortable touch-none flex-col items-center justify-center gap-space-1 rounded-2xl border-2 px-space-3 py-space-2 font-ui text-body-sm font-semibold text-parchment-light'

export function choiceStyle(held: boolean, highlight = false): CSSProperties {
  return {
    background: I.night,
    borderColor: held ? I.amberLight : highlight ? I.turquoise : I.gold,
    boxShadow: held ? `0 0 0 4px ${I.gold}` : highlight ? `0 0 0 3px ${I.turquoise}` : undefined,
  }
}

/** How long "Show me how" points at the pieces. */
export const DEMO_MS = 2400

/** A "not yet" piece bobs twice and settles (no motion under Still). */
export function bobOnce(still: boolean): CSSProperties | undefined {
  return still ? undefined : { animation: 'realm-bob 0.5s ease-in-out 2 alternate' }
}
