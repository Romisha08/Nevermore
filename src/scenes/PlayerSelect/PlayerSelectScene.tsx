import { useEffect, useMemo, useRef, useState } from 'react'

import { MAX_PROFILES, activateProfile, readLegacySave, removeExplorer, selectionMode, useProfileStore } from '@core/profiles'
import type { ProfileRecord } from '@core/profiles'
import { Button } from '@ui/Button'
import { LiveAnnouncer } from '@ui/LiveAnnouncer'
import { Transition } from '@ui/Transition'
import { useSoundscape } from '@/hooks/useSoundscape'
import { ATLAS_SOUNDSCAPE } from '@/scenes/Atlas/atlas.audio'

import { CreateExplorerForm } from './CreateExplorerForm'
import { ExplorerCard, NewExplorerCard } from './ExplorerCard'
import { GrownUpsPanel } from './GrownUpsPanel'
import { ParentCheck } from './ParentCheck'
import { RemoveConfirm } from './RemoveConfirm'
import { COPY, removedAnnouncement } from './playerSelectCopy'

type View = 'list' | 'create' | 'parent-check' | 'grown-ups'

export interface PlayerSelectSceneProps {
  /** Injected by tests for the parent check */
  random?: () => number
}

/**
 * Who's exploring tonight? (Spec 05 design §6). Shown by the profile gate in
 * place of the Atlas or a kingdom until an explorer is chosen.
 */
export function PlayerSelectScene({ random }: PlayerSelectSceneProps) {
  const profiles = useProfileStore((s) => s.profiles)
  // Re-read whenever the list changes: removing the original save's owner erases it.
  const mode = useMemo(() => selectionMode(profiles, readLegacySave()), [profiles])
  const [view, setView] = useState<View>(() => (mode === 'list' ? 'list' : 'create'))
  const [removing, setRemoving] = useState<ProfileRecord | null>(null)
  const [announcement, setAnnouncement] = useState({ message: '', nonce: 0 })
  const heading = useRef<HTMLHeadingElement>(null)
  const full = profiles.length >= MAX_PROFILES
  const home: View = profiles.length > 0 && mode !== 'migrate' ? 'list' : 'create'

  useSoundscape(ATLAS_SOUNDSCAPE) // carries on into the Atlas with no gap (design §5.3)

  const announce = (message: string) => {
    setAnnouncement((a) => ({ message, nonce: a.nonce + 1 }))
  }

  useEffect(() => {
    heading.current?.focus()
  }, [view])

  useEffect(() => {
    if (view === 'list' && full) announce(COPY.full)
  }, [view, full])

  useEffect(() => {
    if (view !== 'grown-ups' && view !== 'parent-check') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !removing) setView(home)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [view, removing, home])

  const choose = (profile: ProfileRecord) => {
    void activateProfile(profile)
  }

  async function confirmRemove(profile: ProfileRecord) {
    setRemoving(null)
    await removeExplorer(profile.id)
    announce(removedAnnouncement(profile.name))
    heading.current?.focus()
  }

  return (
    <Transition>
      <main className="relative min-h-dvh w-full overflow-y-auto bg-night-deep text-parchment-light">
        <div className="mx-auto flex max-w-[1040px] flex-col items-center gap-space-6 px-space-5 py-space-7">
          <h1
            ref={view === 'list' ? heading : undefined}
            tabIndex={-1}
            className="text-center font-display text-display text-parchment-light md:text-hero"
          >
            {COPY.title}
          </h1>

          {view === 'list' && (
            <>
              <ul aria-label={COPY.explorers} className="flex flex-wrap justify-center gap-space-5">
                {profiles.map((p) => (
                  <li key={p.id}>
                    <ExplorerCard profile={p} onChoose={choose} />
                  </li>
                ))}
                {!full && (
                  <li>
                    <NewExplorerCard onClick={() => { setView('create') }} />
                  </li>
                )}
              </ul>
              {full && <p className="max-w-[560px] text-center font-body text-body text-parchment-light">{COPY.full}</p>}
              <Button label={COPY.grownUps} variant="ghost" onClick={() => { setView('parent-check') }} />
            </>
          )}

          {view === 'create' && (
            <CreateExplorerForm
              migrating={mode === 'migrate'}
              profiles={profiles}
              onCreated={choose}
              onBack={profiles.length > 0 ? () => { setView('list') } : undefined}
              headingRef={heading}
            />
          )}

          {view === 'parent-check' && (
            <ParentCheck onPass={() => { setView('grown-ups') }} onBack={() => { setView(home) }} random={random} headingRef={heading} />
          )}

          {view === 'grown-ups' && (
            <GrownUpsPanel profiles={profiles} onRemove={setRemoving} onDone={() => { setView(home) }} headingRef={heading} />
          )}
        </div>

        {removing && (
          <RemoveConfirm
            profile={removing}
            onConfirm={() => { void confirmRemove(removing) }}
            onCancel={() => {
              setRemoving(null)
              heading.current?.focus()
            }}
          />
        )}
        <LiveAnnouncer message={announcement.message} nonce={announcement.nonce} />
      </main>
    </Transition>
  )
}
