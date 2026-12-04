import { create } from 'zustand'

import type { RealmId } from '@core/types/realm'

// ═══════════════════════════════════════════════════════════════════════════
// Atlas UI state (design §5.1). In memory only: nothing here is saved. Visited
// status lives in the existing progress store, not here.
// ═══════════════════════════════════════════════════════════════════════════

export interface AtlasUiState {
  /** The kingdom whose panel is open, or null. */
  selectedId: RealmId | null
  /** The kingdom under the pointer or keyboard focus, or null. Drives the glow. */
  highlightedId: RealmId | null
  /** How the selection was made, so focus only moves to the panel for keyboard use. */
  selectionSource: 'pointer' | 'keyboard' | null
  /** Index of the next castle line to show. */
  castleLineIndex: number
  select: (id: RealmId, source: 'pointer' | 'keyboard') => void
  clearSelection: () => void
  highlight: (id: RealmId | null) => void
  nextCastleLine: () => number
  reset: () => void
}

export const useAtlasUiStore = create<AtlasUiState>()((set, get) => ({
  selectedId: null,
  highlightedId: null,
  selectionSource: null,
  castleLineIndex: 0,
  select: (id, source) => {
    set({ selectedId: id, selectionSource: source })
  },
  clearSelection: () => {
    set({ selectedId: null, selectionSource: null })
  },
  highlight: (id) => {
    set({ highlightedId: id })
  },
  nextCastleLine: () => {
    const current = get().castleLineIndex
    set({ castleLineIndex: current + 1 })
    return current
  },
  reset: () => {
    set({ selectedId: null, highlightedId: null, selectionSource: null, castleLineIndex: 0 })
  },
}))

// ─── Welcome flag ────────────────────────────────────────────────────────────
// Whether the welcome has ended in this page session. Module-level so it
// survives route changes, and deliberately not saved (design §0.3, option W-A).

let welcomeEnded = false

export function hasWelcomeEnded(): boolean {
  return welcomeEnded
}

export function markWelcomeEnded(): void {
  welcomeEnded = true
}

/** For tests: forget that the welcome ended. */
export function resetWelcomeForTests(): void {
  welcomeEnded = false
}
