import type { Emotion } from '@ui/ExpressionRig'

// The seven feelings (design §6.16). Each has a name and its own shape glyph, so a feeling is never
// shown by colour alone. Unreviewed until an educator checks it (REQ-R19).

export type FeelingGlyph = 'sun' | 'drop' | 'wave' | 'star' | 'zigzag' | 'burst' | 'crescent'

export const FEELINGS: Readonly<Record<Emotion, { name: string; glyph: FeelingGlyph }>> = {
  happy: { name: 'Happy', glyph: 'sun' },
  sad: { name: 'Sad', glyph: 'drop' },
  worried: { name: 'Worried', glyph: 'wave' },
  excited: { name: 'Excited', glyph: 'star' },
  frustrated: { name: 'Frustrated', glyph: 'zigzag' },
  surprised: { name: 'Surprised', glyph: 'burst' },
  lonely: { name: 'Lonely', glyph: 'crescent' },
}

export function feelingName(e: Emotion): string {
  return FEELINGS[e].name
}
