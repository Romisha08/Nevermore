import type { Soundscape } from '@core/types/audio'

// ═══════════════════════════════════════════════════════════════════════════
// Society Hall audio (design §2.3, §5.3). The only place the hall's loop paths
// live; one-shot sounds are named SfxEvents in soundCatalog.ts.
// ═══════════════════════════════════════════════════════════════════════════

/** Warm hall music and a soft hearth crackle. Claiming it crossfades from the storm. */
export const HALL_SOUNDSCAPE: Soundscape = {
  id: 'intro.hall',
  music: '/audio/intro/society-hall.wav',
  ambience: ['/audio/intro/hearth-crackle.wav'],
}
