import type { FinaleCaption } from '@core/realm/types'

/** A finale never holds input longer than this (design §8). */
export const MAX_FINALE_MS = 8000
/** Each caption stays at least this long, unless the child skips. */
export const MIN_CAPTION_MS = 3000

/** The caption to show at `elapsed` ms: the latest one that has started. */
export function captionAt(captions: readonly FinaleCaption[], elapsed: number): string {
  let text = ''
  for (const c of captions) if (c.atMs <= elapsed) text = c.text
  return text
}
