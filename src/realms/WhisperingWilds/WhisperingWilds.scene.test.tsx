import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { RealmRoute } from '@core/routing/RealmRoute'
import { TEST_STAGES, setPageHidden, trackListeners } from '@core/realm/testKit'
import { renderRealm } from '@ui/RealmShell/__fixtures__/renderRealm'

import { PATH_PUZZLES } from './challenges/LostForestPaths/content'
import { fits, gapIndexes } from './challenges/LostForestPaths/rules'
import { whisperingWildsSpec } from './whisperingWildsSpec'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

// These tests play whole activities through the shell over the painted forest.
vi.setConfig({ testTimeout: 20_000 })

const REALM = 'whispering-wilds'
const ALL_PUZZLES = [...PATH_PUZZLES[1], ...PATH_PUZZLES[2], ...PATH_PUZZLES[3]]

// Load the lazy modules once, so React.lazy resolves within act() under fake timers.
await Promise.all([
  import('./scene'),
  import('./challenges/LostForestPaths/LostForestPaths'),
  import('./challenges/FireflySequence/FireflySequence'),
  import('./challenges/AncientTreeRiddles/AncientTreeRiddles'),
])

beforeEach(() => {
  vi.useFakeTimers()
  useProgressStore.getState().resetProgress()
  setPageHidden(false)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}
const tray = (id: string) => {
  const el = document.querySelector<HTMLButtonElement>(`[data-tray="${id}"]`)
  if (!el) throw new Error(`no tray ${id}`)
  return el
}
const lanterns = () => document.querySelector('[data-lanterns] .sr-only')?.textContent

async function enter(options?: Parameters<typeof renderRealm>[1]) {
  const view = renderRealm(whisperingWildsSpec, options)
  fireEvent.keyDown(window, { key: 'Enter' })
  await flush()
  return view
}

/** Plays Lost Forest Paths to the end by tapping the right stones. */
async function playPaths() {
  fireEvent.click(tray('lost-forest-paths'))
  // The activity view is lazy (preloaded above): let it resolve inside act.
  for (let i = 0; i < 20 && !document.querySelector('[data-activity-view]'); i++) await flush(10)
  for (let round = 0; round < 4; round++) {
    const id = document.querySelector<HTMLElement>('[data-activity-view]')?.dataset.puzzle
    const puzzle = ALL_PUZZLES.find((p) => p.id === id)
    if (!puzzle) throw new Error(`round ${String(round)}: no puzzle on screen`)
    const used = new Set<string>()
    for (const g of gapIndexes(puzzle)) {
      const stone = puzzle.stones.find((s) => !used.has(s.id) && fits(puzzle, g, s.token))
      if (!stone) throw new Error('unsolvable')
      used.add(stone.id)
      fireEvent.click(document.querySelector(`[data-piece="${stone.id}"]`) as HTMLElement)
      fireEvent.click(document.querySelector(`[data-drop-slot="cell-${String(g)}"]`) as HTMLElement)
    }
    await flush(1000)
  }
  await flush(1500)
}

describe('The Whispering Wilds (REQ-R11, R17-02)', () => {
  it('opens from the realm route, with one h1, Back, three activities and the lanterns', async () => {
    render(
      <MemoryRouter initialEntries={[`/realm/${REALM}`]}>
        <Routes>
          <Route path="/realm/:realmId" element={<RealmRoute />} />
          <Route path="/atlas" element={<p>Atlas page</p>} />
        </Routes>
      </MemoryRouter>,
    )
    for (let i = 0; i < 20 && !document.querySelector(`[data-realm="${REALM}"]`); i++) await flush(10)
    expect(screen.getByRole('heading', { level: 1, name: 'The Whispering Wilds' })).toBeInTheDocument()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(document.querySelector(`[data-realm="${REALM}"]`)).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Back to the Atlas' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
    expect(lanterns()).toBe('No lanterns are lit.')
  })

  it('greets a first visit through Salem, and his curiosities are keyboard-reachable buttons', async () => {
    await enter()
    expect(document.querySelector('[data-live-announcer]')).toHaveTextContent('Salem: Hello, little problem-solver!')
    for (const c of whisperingWildsSpec.discoverables) expect(screen.getByRole('button', { name: c.label })).toBeInTheDocument()
  })

  it('completing Lost Forest Paths records it once, lights its lantern and shows the glowing path and grove', async () => {
    const complete = vi.spyOn(useProgressStore.getState(), 'completeChallenge')
    await enter()
    await playPaths()
    expect(complete).toHaveBeenCalledTimes(1)
    expect(complete).toHaveBeenCalledWith(REALM, 'lost-forest-paths')
    expect(lanterns()).toBe('One lantern is lit.')
    expect(document.querySelector('[data-path-glow]')).toHaveAttribute('data-path-glow', 'true')
    expect(document.querySelector('[data-grove]')).toHaveAttribute('data-grove', 'true')
  })

  it('the second activity wakes the tree once: the finale plays, ends in the awake forest, and can be replayed', async () => {
    useProgressStore.getState().completeChallenge(REALM, 'firefly-sequence')
    await enter()
    await playPaths()
    expect(document.querySelectorAll('[data-wilds-finale]')).toHaveLength(1)
    await flush(600)
    expect(document.querySelector('[data-finale-caption]')).toHaveTextContent('The Whispering Tree is waking.')
    expect(document.querySelector('[data-live-announcer]')).toHaveTextContent('The Whispering Tree is waking.')
    await flush(8000)
    expect(document.querySelector('[data-wilds-finale]')).toBeNull()
    expect(document.querySelector('[data-wilds-env]')).toHaveAttribute('data-awake', 'true')
    expect(screen.getByRole('button', { name: 'Watch the finale again' })).toBeInTheDocument()
  })

  it('Escape closes an open activity and focus returns to the tray', async () => {
    await enter()
    tray('firefly-sequence').focus()
    fireEvent.click(tray('firefly-sequence'))
    await flush()
    expect(screen.getByRole('region', { name: 'The Firefly Sequence' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush()
    expect(screen.queryByRole('region', { name: 'The Firefly Sequence' })).toBeNull()
    expect(tray('firefly-sequence')).toHaveFocus()
  })

  it.each(TEST_STAGES.map((s) => [s.name, s] as const))('lays out at the %s stage, with the AudioControls corner free', async (_n, stage) => {
    await enter({ stage })
    expect(document.querySelectorAll('[data-hotspot]').length).toBe(3 + 1 + whisperingWildsSpec.discoverables.length)
    expect(document.querySelector('[data-tray]')?.closest('[class*="right-[84px]"]')).not.toBeNull()
  })

  it('Still scene and lite both keep every control, and Still runs no loops', async () => {
    await enter({ still: true, lite: true, level: 3 })
    const stage = document.querySelector('[data-realm-stage]')
    expect(stage).toHaveAttribute('data-still', 'true')
    expect(stage).toHaveAttribute('data-detail', 'lite')
    expect(stage?.innerHTML).not.toMatch(/animate-/)
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
  })

  it('mounting and unmounting 10 times leaves no listeners or timers behind', async () => {
    const before = vi.getTimerCount()
    const listeners = trackListeners()
    try {
      for (let i = 0; i < 10; i++) {
        const view = await enter()
        view.unmount()
      }
      expect(listeners.net()).toBe(0)
    } finally {
      listeners.restore()
    }
    expect(vi.getTimerCount()).toBe(before)
  })
})
