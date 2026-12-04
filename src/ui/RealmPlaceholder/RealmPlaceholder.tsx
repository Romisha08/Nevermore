import { useNavigate } from 'react-router-dom'

import { realmRegistry } from '@core/routing/realmRegistry'
import type { RealmId } from '@core/types/realm'
import { Button } from '@ui/Button'
import { Transition } from '@ui/Transition'

export interface RealmPlaceholderProps {
  realmId: RealmId
}

/**
 * The view a realm shows until its own scene is built (Spec 04 task 1.4).
 * Each realm's `scene.tsx` renders it and replaces it in that realm's phase.
 */
export function RealmPlaceholder({ realmId }: RealmPlaceholderProps) {
  const navigate = useNavigate()
  const { name, colorPalette } = realmRegistry[realmId]
  return (
    <Transition>
      <main
        aria-label={name}
        data-realm-placeholder={realmId}
        className="flex h-dvh w-full flex-col items-center justify-center gap-space-5 bg-night-deep px-space-5 text-center"
        style={{ backgroundImage: `radial-gradient(circle at 50% 55%, ${colorPalette.primary}66, transparent 62%)` }}
      >
        <h1 className="font-display text-display text-parchment-light">{name}</h1>
        <p className="font-body text-body text-parchment-light">This kingdom is still waking up.</p>
        <Button
          label="Back to the Atlas"
          variant="secondary"
          onClick={() => {
            void navigate('/atlas')
          }}
        />
      </main>
    </Transition>
  )
}
