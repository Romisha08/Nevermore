import { Suspense, lazy, useEffect } from 'react'
import type { ReactNode } from 'react'

import { activateProfile, boundProgressKey, clearActiveProfile, useActiveProfile, useProfileStore } from '@core/profiles'

import { AtlasLoading } from './AtlasLoading'
import { ChangeExplorerButton } from './ChangeExplorerButton'

// Lazy, so the Opening never downloads the selection screen (REQ-P02-07).
const PlayerSelectScene = lazy(() => import('@/scenes/PlayerSelect').then((m) => ({ default: m.PlayerSelectScene })))

export interface ProfileGateProps {
  children: ReactNode
  /** Shows the "Change explorer" lantern over the page (the Atlas only, design §5.4) */
  changeExplorer?: boolean
}

/**
 * Spec 05 design §5.1. Renders its children only once an explorer is chosen
 * for this session and their progress has finished loading. Until then it
 * shows the selection screen in their place; the URL never changes.
 */
export function ProfileGate({ children, changeExplorer = false }: ProfileGateProps) {
  const id = useActiveProfile((s) => s.id)
  const status = useActiveProfile((s) => s.status)
  const profile = useProfileStore((s) => (id === null ? undefined : s.profiles.find((p) => p.id === id)))

  useEffect(() => {
    if (id === null) return
    // A remembered explorer who no longer exists (removed, or damaged registry).
    if (!profile) clearActiveProfile()
    // A page refresh: restore this session's explorer before showing the game.
    else if (status === 'idle') void activateProfile(profile)
  }, [id, profile, status])

  if (profile && status === 'ready' && boundProgressKey() === profile.storageKey) {
    return (
      <>
        {children}
        {changeExplorer && <ChangeExplorerButton profile={profile} />}
      </>
    )
  }
  if (profile) return <AtlasLoading />
  return (
    <Suspense fallback={<AtlasLoading />}>
      <PlayerSelectScene />
    </Suspense>
  )
}
