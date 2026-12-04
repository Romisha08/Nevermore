import { createJSONStorage } from "zustand/middleware";
import type { PersistStorage, StateStorage } from "zustand/middleware";

import { UNREADABLE_SUFFIX } from "./types";

// Spec 05 design §3.2–3.3. A thin layer between Zustand `persist` and the
// browser's storage:
// • unreadable (non-JSON) text is kept aside under `<key>:unreadable` and read
//   as "no save", so a damaged save never leaves the previous explorer's
//   progress in memory;
// • while an explorer switch is in progress, progress writes are dropped, so
//   nothing can land on a key whose data has not finished loading;
// • storage errors (quota, private mode) never reach the game (REQ-P07-08).

// • while no explorer is chosen (the Opening and Intro), progress writes are
//   also dropped, so nothing played before choosing can change anyone's save.
//   Both locks start open, so code that never loads the profile system (and the
//   Spec 01–04 tests) behaves exactly as before.

let switching = false;
let noExplorer = false;

export function lockProgressWrites(): void {
  switching = true;
}

export function unlockProgressWrites(): void {
  switching = false;
}

/** Locked while no explorer is active (activeProfile.ts). */
export function setNoExplorerLock(locked: boolean): void {
  noExplorer = locked;
}

export function areProgressWritesLocked(): boolean {
  return switching || noExplorer;
}

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

function guarded(backing: StateStorage, lockable: boolean): StateStorage {
  const check = (name: string, text: string | null): string | null => {
    if (text === null || isJson(text)) return text;
    try {
      const aside = name + UNREADABLE_SUFFIX;
      if (backing.getItem(aside) === null) void backing.setItem(aside, text);
    } catch {
      // Keeping a copy is best effort only.
    }
    return null;
  };
  return {
    getItem: (name) => {
      try {
        const text = backing.getItem(name);
        return text instanceof Promise
          ? text.then((t) => check(name, t)).catch(() => null)
          : check(name, text);
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      if (lockable && areProgressWritesLocked()) return;
      try {
        const done = backing.setItem(name, value);
        if (done instanceof Promise) done.catch(() => undefined);
      } catch {
        // Full or unavailable storage: keep playing in memory.
      }
    },
    removeItem: (name) => {
      try {
        const done = backing.removeItem(name);
        if (done instanceof Promise) done.catch(() => undefined);
      } catch {
        // Nothing to do.
      }
    },
  };
}

/**
 * Persist storage for the progress store. `getBacking` is normally
 * `() => localStorage`; tests pass a delayed backing to exercise asynchronous
 * rehydration. Returns undefined when storage is unavailable, which makes
 * `persist` keep state in memory only.
 */
export function createProgressStorage<S>(
  getBacking: () => StateStorage,
): PersistStorage<S> | undefined {
  return createJSONStorage<S>(() => guarded(getBacking(), true));
}

/** Persist storage for the explorer registry: parse-safe, never locked. */
export function createRegistryStorage<S>(
  getBacking: () => StateStorage,
): PersistStorage<S> | undefined {
  return createJSONStorage<S>(() => guarded(getBacking(), false));
}
