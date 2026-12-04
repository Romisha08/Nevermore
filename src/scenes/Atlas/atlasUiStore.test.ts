import { afterEach, describe, expect, it } from 'vitest'

import {
  hasWelcomeEnded,
  markWelcomeEnded,
  resetWelcomeForTests,
  useAtlasUiStore,
} from './atlasUiStore'

afterEach(() => {
  useAtlasUiStore.getState().reset()
  resetWelcomeForTests()
})

describe('atlasUiStore', () => {
  it('selecting a kingdom replaces the previous selection', () => {
    const s = useAtlasUiStore.getState()
    s.select('whispering-wilds', 'pointer')
    s.select('hollow-hearth', 'keyboard')
    expect(useAtlasUiStore.getState().selectedId).toBe('hollow-hearth')
    expect(useAtlasUiStore.getState().selectionSource).toBe('keyboard')
  })

  it('clears the selection', () => {
    const s = useAtlasUiStore.getState()
    s.select('clockwork-crypt', 'pointer')
    s.clearSelection()
    expect(useAtlasUiStore.getState().selectedId).toBeNull()
  })

  it('cycles castle line indices upward', () => {
    const s = useAtlasUiStore.getState()
    expect([s.nextCastleLine(), s.nextCastleLine(), s.nextCastleLine()]).toEqual([0, 1, 2])
  })

  it('resets everything', () => {
    const s = useAtlasUiStore.getState()
    s.select('peculiar-atelier', 'pointer')
    s.highlight('peculiar-atelier')
    s.reset()
    const after = useAtlasUiStore.getState()
    expect(after.selectedId).toBeNull()
    expect(after.highlightedId).toBeNull()
    expect(after.castleLineIndex).toBe(0)
  })

  it('remembers the welcome ended in memory only', () => {
    expect(hasWelcomeEnded()).toBe(false)
    markWelcomeEnded()
    expect(hasWelcomeEnded()).toBe(true)
    expect(window.localStorage.getItem('nevermore-progress')).toBeNull()
  })

  it('never writes to localStorage', () => {
    window.localStorage.clear()
    useAtlasUiStore.getState().select('thornveil-conservatory', 'pointer')
    markWelcomeEnded()
    expect(window.localStorage.length).toBe(0)
  })
})
