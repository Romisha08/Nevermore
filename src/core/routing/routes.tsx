import { Suspense, lazy } from 'react'
import { Navigate, createBrowserRouter } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'

import { OpeningScene } from '@/scenes/Opening'
import { SocietyIntroScene } from '@/scenes/SocietyIntro'

import { AtlasLoading } from './AtlasLoading'
import { endTurnOnOpeningRoutes } from './endTurn'
import { ProfileGate } from './ProfileGate'
import { RealmError } from './RealmError'
import { RealmRoute } from './RealmRoute'

// ─── Router ───────────────────────────────────────────────────────────────────
// /atlas is the Enchanted Atlas (Spec 03), loaded lazily so the opening never
// downloads Atlas code. /realm/:realmId is a playable realm (Spec 04): each
// realm's scene is its own lazy chunk (realmLoaders.ts), and an unknown id
// goes back to the Atlas. RouteStubs.tsx keeps the legacy, test-only Atlas and
// realm placeholders; the router never uses them.
// Spec 05: both are behind the explorer gate (ProfileGate), which shows the
// selection screen in their place until an explorer is chosen. Reaching / or
// /intro ends the current explorer's turn (endTurn.ts).

const AtlasScene = lazy(() => import('@/scenes/Atlas').then((m) => ({ default: m.AtlasScene })))

/** The application's routes. Exported so tests can render the real table in a memory router. */
export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <OpeningScene />,
  },
  {
    path: '/intro',
    element: <SocietyIntroScene />,
  },
  {
    path: '/atlas',
    element: (
      <ProfileGate changeExplorer>
        <Suspense fallback={<AtlasLoading />}>
          <AtlasScene />
        </Suspense>
      </ProfileGate>
    ),
  },
  {
    path: '/realm/:realmId',
    element: (
      <ProfileGate>
        <RealmRoute />
      </ProfileGate>
    ),
    errorElement: <RealmError />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]

export const router = createBrowserRouter(appRoutes)
endTurnOnOpeningRoutes(router)
