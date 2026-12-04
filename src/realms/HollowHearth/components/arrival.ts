import { useSyncExternalStore } from 'react'

import { handoverVeil } from '../entrance/entranceTimeline'

// The threshold dissolve's hand-over (entrance spec §5.3): the entrance tells the hub when it has
// arrived and how bright the last frame was; the hub's arrival wash and dim veil take it from
// there. In memory only, never saved (the Thornveil keeperSession pattern).

export interface ArrivalState {
  /** none: no wash (the hub alone); covered: an entrance is playing; arrived: the wash is easing off. */
  phase: 'none' | 'covered' | 'arrived'
  /** The navy dim veil's starting opacity (0 when the cinematic played to its end). */
  dim: number
  /** How long the dim veil takes to lift, in seconds. */
  liftS: number
  /** Changes on every arrival, so a new arrival restarts the wash. */
  n: number
}

const NONE: ArrivalState = { phase: 'none', dim: 0, liftS: 0, n: 0 }
let state: ArrivalState = NONE
const listeners = new Set<() => void>()

function set(next: ArrivalState): void {
  state = next
  for (const l of listeners) l()
}

export const hearthArrival = {
  get: (): ArrivalState => state,
  /** An entrance has started: the hub under it is fully washed. */
  cover: (): void => {
    set({ phase: 'covered', dim: 0, liftS: 0, n: state.n })
  },
  /** The entrance has ended; `luma` is the mean relative luminance of its last frame. */
  arrive: (luma: number): void => {
    if (state.phase === 'arrived') return
    const veil = handoverVeil(luma)
    set({ phase: 'arrived', dim: veil.opacity, liftS: veil.liftS, n: state.n + 1 })
  },
  /** The identity bloom is over, or the hub has unmounted. */
  settle: (): void => {
    if (state.phase !== 'none') set({ ...NONE, n: state.n })
  },
  subscribe: (onChange: () => void): (() => void) => {
    listeners.add(onChange)
    return () => {
      listeners.delete(onChange)
    }
  },
  resetForTests: (): void => {
    state = NONE
    listeners.clear()
  },
}

export function useArrival(): ArrivalState {
  return useSyncExternalStore(hearthArrival.subscribe, hearthArrival.get, hearthArrival.get)
}
