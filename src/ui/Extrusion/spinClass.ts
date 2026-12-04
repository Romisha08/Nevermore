import type { DetailLevel } from '@core/realm/types'

export type ExtrusionSpin = 'none' | 'hub' | 'run'

const SPIN_CLASS: Record<ExtrusionSpin, string> = {
  none: '',
  hub: 'animate-realm-gear-spin',
  run: 'animate-realm-gear-run',
}

/** Which rotation class applies (pure, for tests). Lite keeps only meaningful machine motion. */
export function spinClass(spin: ExtrusionSpin, detail: DetailLevel, still: boolean): string {
  if (still || spin === 'none') return ''
  if (detail === 'lite' && spin === 'hub') return ''
  return SPIN_CLASS[spin]
}
