import { useEffect } from 'react'

import { useAudio } from '@/hooks/useAudio'

/**
 * If the Atlas is opened without an earlier gesture (a direct visit), unlock
 * audio on the first pointer or key press (design §7.4). Nothing in the Atlas
 * depends on sound, so a locked browser simply stays silent until then.
 */
export function useFirstGestureUnlock(): void {
  const { unlock, isUnlocked } = useAudio()
  useEffect(() => {
    if (isUnlocked()) return
    const onGesture = () => {
      unlock()
      remove()
    }
    const remove = () => {
      window.removeEventListener('pointerdown', onGesture, true)
      window.removeEventListener('keydown', onGesture, true)
    }
    window.addEventListener('pointerdown', onGesture, true)
    window.addEventListener('keydown', onGesture, true)
    return remove
  }, [unlock, isUnlocked])
}
