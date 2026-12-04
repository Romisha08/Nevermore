import type { Soundscape } from '@core/types/audio'

// ═══════════════════════════════════════════════════════════════════════════
// Storm scene audio (design §2.1, §5.3). The only place the opening's loop
// paths live; one-shot sounds are named SfxEvents in soundCatalog.ts.
// ═══════════════════════════════════════════════════════════════════════════

const GOTHIC_AMBIENCE = '/audio/opening/gothic-ambience.wav'
const STORM_RAIN = '/audio/opening/storm-rain.wav'
const WIND_SOFT = '/audio/opening/wind-soft.wav'

/** From the entry tap: the gothic ambience bed and rain. */
export const STORM_SOUNDSCAPE_START: Soundscape = {
  id: 'opening.storm',
  music: GOTHIC_AMBIENCE,
  ambience: [STORM_RAIN],
}

/** From the `approach` beat: wind joins on ambience channel 1. Music and rain keep playing. */
export const STORM_SOUNDSCAPE_FULL: Soundscape = {
  id: 'opening.storm-wind',
  music: GOTHIC_AMBIENCE,
  ambience: [STORM_RAIN, WIND_SOFT],
}
