// ═══════════════════════════════════════════════════════════════════════════
// The one reviewed list of shared child-facing feedback lines (design §3.10,
// REQ-R04-01). Positive first, 12 words or fewer, no forbidden words, and no
// mention of how many activities wake the finale (REQ-R02-11).
// Realm-specific lines live in each realm's content/lines.ts.
// ═══════════════════════════════════════════════════════════════════════════

export const CELEBRATE_LINES = [
  'You found it!',
  'Look at that glow!',
  'That fits beautifully!',
  'Wonderful looking!',
  'Yes! That one belongs there.',
] as const

/** Hint step 1: warm, notices the effort, invites another look. */
export const GENTLE_LINES = [
  'Almost! Let\u2019s look again.',
  'Good looking. Try another way.',
  'Nice thinking! Let\u2019s explore another way.',
  'So close! Have another peek.',
] as const

export const HIGHLIGHT_LINES = ['Look over here.', 'This part might help.'] as const

export const POINT_LINES = ['How about this spot?', 'Let\u2019s look here together.'] as const

export const TOGETHER_LINES = ['Let\u2019s do this one together.'] as const

export const DIFFERENT_LINE = 'Try a different one'
export const SHOW_ME_LINE = 'Show me how'
export const EXIT_LINE = 'Back to the kingdom'

export const ALL_FEEDBACK_LINES: readonly string[] = [
  ...CELEBRATE_LINES,
  ...GENTLE_LINES,
  ...HIGHLIGHT_LINES,
  ...POINT_LINES,
  ...TOGETHER_LINES,
  DIFFERENT_LINE,
  SHOW_ME_LINE,
  EXIT_LINE,
]

/** Lines a realm character may say, by hint step (design §3.9). */
export function lineForHint(step: 1 | 2 | 3 | 4, seed: number): string {
  const list = step === 1 ? GENTLE_LINES : step === 2 ? HIGHLIGHT_LINES : step === 3 ? POINT_LINES : TOGETHER_LINES
  return list[seed % list.length]
}

export function celebrateLine(seed: number): string {
  return CELEBRATE_LINES[seed % CELEBRATE_LINES.length]
}

// ─── Scanners (REQ-R04-06, REQ-R02-11, REQ-R04-07) ───────────────────────────

/** Words that must never reach a child. "lost" is allowed only as an adjective. */
export const FORBIDDEN_WORDS: readonly RegExp[] = [
  /\bwrong\b/i,
  /\bincorrect\b/i,
  /\bfail(s|ed|ing|ure)?\b/i,
  /\bmistakes?\b/i,
  /\bbad\b/i,
  /\blos(e|es|ing|er)\b/i,
  /\b(you|we|they|i)('ve| have)? lost\b/i,
  /\bgame over\b/i,
  /\bhurry\b/i,
  /\bquick(ly)?\b/i,
  /\btime'?s up\b/i,
  /\bpunish\w*/i,
  /\bstupid\b/i,
  /\bdumb\b/i,
  /\bno!/i,
]

/** Wording that would reveal or press the finale threshold. */
export const THRESHOLD_PHRASES: readonly RegExp[] = [
  /\b(2|two) of (3|three)\b/i,
  /\bone more\b/i,
  /\balmost there\b/i,
  /\bfinish(ed|ing)?\b/i,
  /\bcomplete them all\b/i,
  /\bremaining\b/i,
  /\bleft to (do|go|play)\b/i,
  /\bto go\b/i,
]

function matches(text: string, patterns: readonly RegExp[]): string[] {
  const found: string[] = []
  for (const re of patterns) {
    const m = re.exec(text)
    if (m) found.push(m[0])
  }
  return found
}

export function findForbidden(text: string): string[] {
  return matches(text, FORBIDDEN_WORDS)
}

export function findThresholdPhrases(text: string): string[] {
  return matches(text, THRESHOLD_PHRASES)
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export const MAX_LINE_WORDS = 12
