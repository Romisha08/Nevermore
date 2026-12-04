import { useSyncExternalStore } from "react";

// What one visit to the Crypt shares between parts that the shell keeps apart: the entry
// (which knows how the child arrived), the environment (which plays the world reveal and the
// songbird crossing) and Tick-Tock (who spreads his wings in the finale). Session-only, never
// persisted, and never read by another realm.

export interface CryptSession {
  /** Set when a first-entry cinematic was shown (played or skipped): the reveal plays. */
  reveal: { birds: boolean; startedAt: number } | null;
  /** Tick-Tock's wings are open in the finale. */
  wingsOpen: boolean;
}

const EMPTY: CryptSession = { reveal: null, wingsOpen: false };
let state: CryptSession = EMPTY;
const listeners = new Set<() => void>();

function set(next: Partial<CryptSession>): void {
  state = { ...state, ...next };
  for (const l of listeners) l();
}

export const cryptSession = {
  get: (): CryptSession => state,
  /** A new visit: nothing is revealing yet. */
  begin(): void {
    set({ reveal: null, wingsOpen: false });
  },
  /** The cinematic handed off to the valley (at its end or on a skip after it started). */
  startReveal(birds: boolean, now: number): void {
    set({ reveal: { birds, startedAt: now } });
  },
  endReveal(): void {
    if (state.reveal) set({ reveal: null });
  },
  setWings(open: boolean): void {
    if (state.wingsOpen !== open) set({ wingsOpen: open });
  },
  subscribe: (onChange: () => void): (() => void) => {
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  },
  /** For tests only. */
  resetForTests(): void {
    state = EMPTY;
    listeners.clear();
  },
};

export function useCryptSession(): CryptSession {
  return useSyncExternalStore(
    cryptSession.subscribe,
    cryptSession.get,
    cryptSession.get,
  );
}
