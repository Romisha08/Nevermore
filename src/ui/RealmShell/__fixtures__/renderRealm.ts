import { createElement } from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { useProgressStore } from '@core/progress/progressStore'
import { resetStillSceneForTests } from '@core/realm/hooks/useRealmMotion'
import { downgradeToLite, resetDetailForTests } from '@core/realm/performance'
import { TEST_STAGES, installResizeObserver, setReducedMotion, setWindow } from '@core/realm/testKit'
import type { RealmSceneSpec } from '@core/realm/types'

import { RealmShell } from '../RealmShell'

// Test-only (Spec 04 task 1.12): renders a realm in its shell at a test stage.
// It lives here, not in testKit, because testKit must not import framer-motion
// or howler: tests mock those modules with testKit's own stubs.

export interface RenderRealmOptions {
  /** How many of the realm's activities are already complete (0–3). */
  level?: 0 | 1 | 2 | 3
  /** Start with the Still scene on (as under prefers-reduced-motion). */
  still?: boolean
  /** Start in lite detail. */
  lite?: boolean
  stage?: (typeof TEST_STAGES)[number]
}

export function renderRealm(spec: RealmSceneSpec, { level = 0, still = false, lite = false, stage = TEST_STAGES[0] }: RenderRealmOptions = {}) {
  setWindow(stage.width, stage.height)
  installResizeObserver()
  resetStillSceneForTests()
  resetDetailForTests()
  setReducedMotion(still)
  if (lite) downgradeToLite()
  const store = useProgressStore.getState()
  for (const a of spec.activities.slice(0, level)) store.completeChallenge(spec.config.id, a.id)
  // A saved realm past the threshold has already seen its finale.
  if (level >= 2) store.markFinaleSeen(spec.config.id)
  return render(
    createElement(
      MemoryRouter,
      { initialEntries: [`/realm/${spec.config.id}`] },
      createElement(
        Routes,
        null,
        createElement(Route, { path: '/realm/:realmId', element: createElement(RealmShell, { spec }) }),
        createElement(Route, { path: '/atlas', element: createElement('p', null, 'Atlas page') }),
      ),
    ),
  )
}
