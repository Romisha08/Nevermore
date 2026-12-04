import type { Soundscape } from '@core/types/audio'

// ═══════════════════════════════════════════════════════════════════════════
// Atlas audio (Spec 03 design §12.3). The only place the Atlas loop paths live;
// one-shot sounds are named SfxEvents in soundCatalog.ts.
// ═══════════════════════════════════════════════════════════════════════════

/** A calm music-box theme, the dark sea and soft wind chimes. Claiming it crossfades from the Society hall. */
export const ATLAS_SOUNDSCAPE: Soundscape = {
  id: 'atlas',
  music: '/audio/atlas/atlas-theme.wav',
  ambience: ['/audio/atlas/sea-night.wav', '/audio/atlas/wind-chimes.wav'],
}
