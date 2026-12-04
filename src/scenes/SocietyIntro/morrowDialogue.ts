// ═══════════════════════════════════════════════════════════════════════════
// Morrow's greeting (design §3.2). Data only, so wording can change without
// touching the scene. Every line is 15 words or fewer (REQ-O05-03).
// ═══════════════════════════════════════════════════════════════════════════

export interface DialogueLine {
  readonly speaker: 'Morrow'
  readonly text: string
}

export const MORROW_DIALOGUE: readonly DialogueLine[] = [
  { speaker: 'Morrow', text: "Oh! A visitor! Hello there. I'm Morrow, keeper of the castle's secrets." },
  { speaker: 'Morrow', text: "Welcome to the Curious Children's Society, where every question is a key." },
  { speaker: 'Morrow', text: 'Beyond these walls are six secret lands, full of puzzles and wonders.' },
  { speaker: 'Morrow', text: "I can't open them alone… but I have a feeling you can." },
  { speaker: 'Morrow', text: "Shall we go exploring? Stay curious. That's our explorer's motto!" },
]

/** Words in a line, split on whitespace. */
export function wordCount(text: string): number {
  return text.trim().split(/\s+/).length
}
