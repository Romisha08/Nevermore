import { useEffect } from 'react'

import { releaseSoundscape, setSoundscape } from '@core/audio/soundscape'
import type { Soundscape } from '@core/types/audio'

export interface UseSoundscapeOptions {
  /** Claim only while true (default: true) */
  active?: boolean
}

/**
 * Claim a scene soundscape while the component is mounted and `active`.
 * Pass a stable soundscape object (a module-level constant from the scene's
 * *.audio.ts config), so the claim isn't renewed on every render.
 */
export function useSoundscape(soundscape: Soundscape, { active = true }: UseSoundscapeOptions = {}): void {
  useEffect(() => {
    if (!active) return
    const token = setSoundscape(soundscape)
    return () => {
      releaseSoundscape(token)
    }
  }, [soundscape, active])
}
