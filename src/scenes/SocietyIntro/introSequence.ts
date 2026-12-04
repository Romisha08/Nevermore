import type { Beat } from '@/hooks/useSceneSequence'

// ═══════════════════════════════════════════════════════════════════════════
// The Society Hall's timed beats (design §2.3). After `dialogue`, the child
// moves through Morrow's lines with "Next": nothing advances on a timer.
// ═══════════════════════════════════════════════════════════════════════════

export type IntroPhase = 'arrive' | 'morrow' | 'dialogue'

export const INTRO_BEATS: readonly Beat<IntroPhase>[] = [
  { phase: 'arrive', at: 0 },
  { phase: 'morrow', at: 800 },
  { phase: 'dialogue', at: 2000 },
]

/** "Begin Adventure": the hall fades to night over this long, then the Atlas opens. */
export const LEAVE_FADE_MS = 800

/** Morrow's speaking bob lasts this long before Morrow settles back to idle. */
export const SPEAKING_MS = 300

/** The scene's one accessible description (REQ-O08-04). */
export const HALL_SCENE_LABEL =
  'A warm, candlelit hall with tall bookshelves, a globe, a telescope and a rainy arched window.'
