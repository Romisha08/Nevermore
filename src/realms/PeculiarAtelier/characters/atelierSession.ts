import { useSyncExternalStore } from "react";

import type { ColourId } from "../content/colours";
import type { BaseId } from "../content/parts";

// A tiny in-memory session store (the Crypt's and Thornveil's pattern). It holds what the
// approved progress model does not save: the invention the child built last (before saving it),
// the colour they mixed last (design §5.5: "the last colour mixed"), and the finale's hat toss.
// Never saved; after a reload the hub falls back to the shelf, then to friendly defaults.

export interface AtelierSession {
  /** Parts as saved on the shelf: "front:wheels" (see encodeParts). */
  lastInvention: { base: BaseId; parts: string[] } | null;
  lastColour: ColourId | null;
  hatToss: boolean;
}

const INITIAL: AtelierSession = {
  lastInvention: null,
  lastColour: null,
  hatToss: false,
};
let state: AtelierSession = INITIAL;
const listeners = new Set<() => void>();

function set(next: Partial<AtelierSession>): void {
  state = { ...state, ...next };
  for (const l of listeners) l();
}

export const atelierSession = {
  get: (): AtelierSession => state,
  setLastInvention: (base: BaseId, parts: string[]): void => {
    set({ lastInvention: { base, parts } });
  },
  setLastColour: (colour: ColourId): void => {
    if (state.lastColour !== colour) set({ lastColour: colour });
  },
  setHatToss: (hatToss: boolean): void => {
    if (state.hatToss !== hatToss) set({ hatToss });
  },
  subscribe: (onChange: () => void): (() => void) => {
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  },
  resetForTests: (): void => {
    state = INITIAL;
    listeners.clear();
  },
};

export function useAtelierSession(): AtelierSession {
  return useSyncExternalStore(
    atelierSession.subscribe,
    atelierSession.get,
    atelierSession.get,
  );
}
