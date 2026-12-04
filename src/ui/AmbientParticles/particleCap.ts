import type { DetailLevel } from '@core/realm/types'

/** DOM particle caps (REQ-R09-03, design §2.3). */
export const PARTICLE_CAPS = { hub: 24, activity: 12, lite: 8, still: 0 } as const

export function particleCap(context: 'hub' | 'activity', detail: DetailLevel, still: boolean): number {
  if (still) return PARTICLE_CAPS.still
  if (detail === 'lite') return PARTICLE_CAPS.lite
  return PARTICLE_CAPS[context]
}
