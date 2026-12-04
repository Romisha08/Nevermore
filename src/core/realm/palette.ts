import type { RealmPalette } from './types'

// ═══════════════════════════════════════════════════════════════════════════
// The five art colours shared by two or more realms (design §3.13, §9.5).
// Decorative only: they never carry text and are never the only boundary of a
// control. Nothing here is a global design token, and nothing is added to
// tokens.ts, tailwind.config.ts or global.css (D18). Colours used by only one
// realm live in that realm's own content/palette.ts.
// ═══════════════════════════════════════════════════════════════════════════

export const SHARED_ART_PALETTE = {
  'silver-moon': '#C9D3E6',
  'glow-gold': '#FFD98A',
  burgundy: '#5C1A2E',
  'dusty-rose': '#C98A9B',
  'smoky-violet': '#4B3F6B',
} as const satisfies RealmPalette

/** CSS custom properties for a stage: --art-<name> for every shared and realm entry. */
export function paletteVariables(realm: RealmPalette): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [name, hex] of Object.entries({ ...SHARED_ART_PALETTE, ...realm })) vars[`--art-${name}`] = hex
  return vars
}
