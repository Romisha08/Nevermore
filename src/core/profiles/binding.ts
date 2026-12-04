import { useProgressStore } from '@core/progress/progressStore'

import { lockProgressWrites, unlockProgressWrites } from './safeStorage'
import { LEGACY_PROGRESS_KEY } from './types'

// Spec 05 design §3.2. The one place that re-points the progress store at an
// explorer's storage key.
//
// Isolation, including while rehydration is asynchronous:
// 1. Progress writes are locked before anything else, so no action can save
//    the previous explorer's in-memory state under the new key while it loads.
// 2. Binds run one at a time, in order. Only the latest request does any work;
//    an older request still waiting simply ends. So two loads never overlap
//    and an older load can never finish after a newer one.
// 3. The key is changed before reading. Zustand applies loaded data without
//    writing, and the merge falls back to fresh defaults (progressStore.ts).
// 4. Writes unlock only when the latest bind has finished loading.

let latestTicket = 0
let queue: Promise<unknown> = Promise.resolve()

/** The key the progress store currently reads and writes. */
export function boundProgressKey(): string {
  return useProgressStore.persist.getOptions().name ?? LEGACY_PROGRESS_KEY
}

/**
 * Re-points the progress store at `key` and loads it. Resolves true when this
 * bind is the latest one and has finished; false when a newer bind replaced it.
 */
export function bindProgressStore(key: string): Promise<boolean> {
  latestTicket += 1
  const ticket = latestTicket
  lockProgressWrites()
  const run = queue.then(async () => {
    if (ticket !== latestTicket) return false
    try {
      const api = useProgressStore.persist
      if (api.getOptions().name !== key) api.setOptions({ name: key })
      await api.rehydrate()
      return ticket === latestTicket
    } finally {
      if (ticket === latestTicket) unlockProgressWrites()
    }
  })
  queue = run.catch(() => undefined)
  return run
}

/** Resolves once every bind requested so far has settled. */
export function settleBindings(): Promise<void> {
  return queue.then(() => undefined)
}
