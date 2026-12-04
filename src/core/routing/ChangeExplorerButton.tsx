import { useEffect, useState } from 'react'

import { clearActiveProfile } from '@core/profiles'
import type { ProfileRecord } from '@core/profiles'
import { LanternIcon } from '@ui/LanternIcon'
import { useAudio } from '@/hooks/useAudio'

export interface ChangeExplorerButtonProps {
  profile: ProfileRecord
}

/** Short landscape screens, where the Atlas dock (Morrow) starts at the very top of the left column. */
const SHORT_LANDSCAPE = '(orientation: landscape) and (max-height: 500px)'
/** Gap between the dock's right edge and the button (space-3). */
const GAP = 12

/**
 * On short landscape screens, the x position just right of the Atlas dock, so
 * the button sits over open sea instead of Morrow (Checkpoint 1, 844×390).
 * Elsewhere null: the top-left corner is clear. Reads the dock's position only;
 * no Atlas file is changed.
 */
function useClearLeft(): number | null {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia(SHORT_LANDSCAPE)
    let observer: ResizeObserver | null = null
    let tries = 0
    const update = () => {
      const dock = document.querySelector('[data-atlas-dock]')
      if (!query.matches || !dock) {
        setLeft(null)
        return
      }
      setLeft(Math.round(dock.getBoundingClientRect().right) + GAP)
      if (!observer && typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(update)
        observer.observe(dock)
      }
    }
    // The Atlas chunk loads lazily, so wait briefly for the dock to appear.
    const poll = window.setInterval(() => {
      tries += 1
      update()
      if (document.querySelector('[data-atlas-dock]') || tries >= 40) window.clearInterval(poll)
    }, 250)
    update()
    query.addEventListener('change', update)
    window.addEventListener('resize', update)
    return () => {
      window.clearInterval(poll)
      query.removeEventListener('change', update)
      window.removeEventListener('resize', update)
      observer?.disconnect()
    }
  }, [])
  return left
}

/**
 * "Change explorer" (Spec 05 design §5.4, P3): the current explorer's lantern,
 * drawn by the profile gate over the Atlas without changing Atlas files.
 */
export function ChangeExplorerButton({ profile }: ChangeExplorerButtonProps) {
  const { playSfx } = useAudio()
  const clearLeft = useClearLeft()
  return (
    <button
      type="button"
      aria-label={`Change explorer (${profile.name})`}
      data-change-explorer=""
      onClick={() => {
        playSfx('ui.button-click')
        clearActiveProfile()
      }}
      style={clearLeft === null ? undefined : { left: clearLeft }}
      className={[
        'fixed left-space-3 top-space-3 z-top flex min-h-touch-min min-w-touch-min items-center gap-space-2',
        'rounded-full border-2 border-parchment-dark bg-night-elevated py-space-1 pl-space-2 pr-space-4',
        'font-ui text-body font-semibold text-parchment-light shadow-lg',
        'transition-transform duration-150 ease-out hover:scale-[1.03] hover:bg-night-surface',
      ].join(' ')}
    >
      <LanternIcon lantern={profile.lantern} size={40} />
      <span className="max-w-[12ch] truncate">{profile.name}</span>
    </button>
  )
}
