import { Suspense, lazy, useEffect } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'
import { Navigate, useParams } from 'react-router-dom'

import { useProgressStore } from '@core/progress/progressStore'
import { REALM_IDS, isRealmId } from '@core/types/realm'
import type { RealmId } from '@core/types/realm'

import { RealmLoading } from './RealmLoading'
import { realmLoaders } from './realmLoaders'

export type RealmScenes = Readonly<Record<RealmId, LazyExoticComponent<ComponentType>>>

/** Created once, so a realm's chunk is fetched at most once per session. */
const defaultScenes = Object.fromEntries(REALM_IDS.map((id) => [id, lazy(realmLoaders[id])])) as RealmScenes

export interface RealmRouteProps {
  /** Injected by tests (for example, a scene whose chunk fails to load). */
  scenes?: RealmScenes
}

/**
 * `/realm/:realmId` (design §3.4). Unknown ids go to the Atlas. Arriving from
 * the Atlas, the realm is already visited, so nothing is recorded twice. A
 * direct page load records the visit once.
 */
export function RealmRoute({ scenes = defaultScenes }: RealmRouteProps) {
  const { realmId = '' } = useParams()
  if (!isRealmId(realmId)) return <Navigate to="/atlas" replace />
  const Scene = scenes[realmId]
  return (
    <>
      <VisitOnDirectLoad realmId={realmId} />
      <Suspense fallback={<RealmLoading realmId={realmId} />}>
        <Scene />
      </Suspense>
    </>
  )
}

function VisitOnDirectLoad({ realmId }: { realmId: RealmId }) {
  useEffect(() => {
    const { realms, markVisited } = useProgressStore.getState()
    if (!realms[realmId].visited) markVisited(realmId)
  }, [realmId])
  return null
}
