import type { Beat } from '@/hooks/useSceneSequence'

// ═══════════════════════════════════════════════════════════════════════════
// The storm opening's story beats (design §2.1, §5.2). Times are measured
// from the entry tap. Reduced motion uses the same timings (design §8).
// ═══════════════════════════════════════════════════════════════════════════

export type OpeningPhase = 'entry' | 'storm' | 'approach' | 'doors' | 'title' | 'ready'

export const OPENING_BEATS: readonly Beat<OpeningPhase>[] = [
  { phase: 'storm', at: 0 },
  { phase: 'approach', at: 2500 },
  { phase: 'doors', at: 6500 },
  { phase: 'title', at: 8500 },
  { phase: 'ready', at: 10500 },
]

/** The Skip button appears this long after the entry tap (REQ-O07-01). */
export const SKIP_AVAILABLE_AT_MS = 2000

// ─── Text ────────────────────────────────────────────────────────────────────

export const TITLE_TEXT = 'NEVERMORE'
export const SUBTITLE_TEXT = "The Curious Children's Society"

/** Live-region announcements (design §6.8). */
export const DOORS_ANNOUNCEMENT = 'The castle doors are opening.'
export const TITLE_ANNOUNCEMENT = `${TITLE_TEXT}. ${SUBTITLE_TEXT}.`
