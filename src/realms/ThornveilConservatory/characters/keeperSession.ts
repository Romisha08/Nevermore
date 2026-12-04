import { useSyncExternalStore } from "react";

// A tiny session store, so the finale can ask the keeper and Fennel to look up and smile
// (design §5.4, 6 s beat) without the shell passing anything new (the Crypt's cryptSession pattern).
// In memory only; never saved.

interface KeeperSession {
  lookUp: boolean;
}

let state: KeeperSession = { lookUp: false };
const listeners = new Set<() => void>();

export const keeperSession = {
  get: (): KeeperSession => state,
  setLookUp: (lookUp: boolean): void => {
    if (state.lookUp === lookUp) return;
    state = { ...state, lookUp };
    for (const l of listeners) l();
  },
  subscribe: (onChange: () => void): (() => void) => {
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  },
  resetForTests: (): void => {
    state = { lookUp: false };
    listeners.clear();
  },
};

export function useKeeperSession(): KeeperSession {
  return useSyncExternalStore(
    keeperSession.subscribe,
    keeperSession.get,
    keeperSession.get,
  );
}
