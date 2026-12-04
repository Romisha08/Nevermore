export type LanternState = 'dim' | 'outlined' | 'lit'

const WORDS = ['No lanterns are lit.', 'One lantern is lit.', 'Two lanterns are lit.', 'Three lanterns are lit.']

/** What a screen reader hears. Describes only what is lit, never what is missing (REQ-R02-06, R02-11). */
export function lanternText(lanterns: readonly LanternState[]): string {
  return WORDS[Math.min(lanterns.filter((l) => l === 'lit').length, 3)]
}
