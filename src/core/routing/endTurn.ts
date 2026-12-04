import { clearActiveProfile, useActiveProfile } from '@core/profiles'

// Spec 05 REQ-P01-06. Arriving at the Opening or the Society Intro ends the
// current explorer's turn, so "Continue to the Atlas" and "Begin Adventure"
// always lead to the selection screen. Done by watching the router, so the
// Opening and Intro files and their route elements stay unchanged.

const TURN_ENDS_AT = new Set(['/', '/intro'])

interface WatchableRouter {
  state: { location: { pathname: string } }
  subscribe: (fn: (state: { location: { pathname: string } }) => void) => () => void
}

function normalise(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

function check(pathname: string): void {
  if (TURN_ENDS_AT.has(normalise(pathname)) && useActiveProfile.getState().id !== null) clearActiveProfile()
}

/** Starts watching; returns the unsubscribe function. */
export function endTurnOnOpeningRoutes(router: WatchableRouter): () => void {
  check(router.state.location.pathname)
  return router.subscribe((state) => {
    check(state.location.pathname)
  })
}
