import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { RealmRoute } from '@core/routing/RealmRoute'
import { TEST_STAGES, setPageHidden, trackListeners } from '@core/realm/testKit'
import { renderRealm } from '@ui/RealmShell/__fixtures__/renderRealm'

import { LETTER_WORDS } from './challenges/LetterHunt/content'
import { blockIds, letterOfBlock } from './challenges/LetterHunt/rules'
import { midnightAthenaeumSpec } from './midnightAthenaeumSpec'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

vi.setConfig({ testTimeout: 20_000 })

const REALM = 'midnight-athenaeum'
const ALL_WORDS = [...LETTER_WORDS[1], ...LETTER_WORDS[2], ...LETTER_WORDS[3]]

await Promise.all([
  import('./scene'),
  import('./challenges/LetterHunt/LetterHunt'),
  import('./challenges/WordsComeAlive/WordsComeAlive'),
  import('./challenges/BrokenStorybook/BrokenStorybook'),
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
  const view = renderRealm(midnightAthenaeumSpec, options)
  fireEvent.keyDown(window, { key: 'Enter' })
  await flush()
  return view
}

/** Plays the Letter Hunt to the end by placing the right blocks. */
async function playLetters() {
  fireEvent.click(tray('letter-hunt'))
  for (let i = 0; i < 20 && !document.querySelector('[data-activity-view]'); i++) await flush(10)
  for (let round = 0; round < 4; round++) {
    const id = document.querySelector<HTMLElement>('[data-activity-view]')?.dataset.word
    const item = ALL_WORDS.find((w) => w.id === id)
    if (!item) throw new Error(`round ${String(round)}: no word on screen`)
    const used = new Set<string>()
    for (const g of item.gaps) {
      const block = blockIds(item).find((b) => !used.has(b) && letterOfBlock(item, b) === item.word[g])
      if (!block) throw new Error('no block')
      used.add(block)
      fireEvent.click(document.querySelector(`[data-piece="${block}"]`) as HTMLElement)
      fireEvent.click(document.querySelector(`[data-drop-slot="letter-${String(g)}"]`) as HTMLElement)
    }
    await flush(1000)
  }
  await flush(1500)
}

describe('The Midnight Athenaeum (REQ-R12, R17-02)', () => {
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
    expect(screen.getByRole('heading', { level: 1, name: 'The Midnight Athenaeum' })).toBeInTheDocument()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Back to the Atlas' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
    expect(lanterns()).toBe('No lanterns are lit.')
  })

  it('greets a first visit through Professor Quill, and the curiosities are buttons', async () => {
    await enter()
    expect(document.querySelector('[data-live-announcer]')).toHaveTextContent('Professor Quill: Welcome, little reader!')
    for (const c of midnightAthenaeumSpec.discoverables) expect(screen.getByRole('button', { name: c.label })).toBeInTheDocument()
  })

  it('completing the Letter Hunt records it once, lights its lantern, refills a shelf and opens the magic door', async () => {
    const complete = vi.spyOn(useProgressStore.getState(), 'completeChallenge')
    await enter()
    await playLetters()
    expect(complete).toHaveBeenCalledTimes(1)
    expect(complete).toHaveBeenCalledWith(REALM, 'letter-hunt')
    expect(lanterns()).toBe('One lantern is lit.')
    expect(document.querySelector('[data-shelf-refilled]')).toHaveAttribute('data-shelf-refilled', 'true')
    expect(document.querySelector('[data-magic-door]')).toHaveAttribute('data-magic-door', 'open')
  })

  it('the second activity wakes the stories once: the finale plays, ends in the awake library, and can be replayed', async () => {
    useProgressStore.getState().completeChallenge(REALM, 'words-come-alive')
    await enter()
    await playLetters()
    expect(document.querySelectorAll('[data-athenaeum-finale]')).toHaveLength(1)
    await flush(1100)
    expect(document.querySelector('[data-finale-caption]')).toHaveTextContent('The stories are waking up.')
    await flush(8000)
    expect(document.querySelector('[data-athenaeum-finale]')).toBeNull()
    expect(document.querySelector('[data-athenaeum-env]')).toHaveAttribute('data-awake', 'true')
    expect(document.querySelector('[data-glass-lit]')).toHaveAttribute('data-glass-lit', 'true')
    expect(screen.getByRole('button', { name: 'Watch the finale again' })).toBeInTheDocument()
  })

  it.each(['letter-hunt', 'words-come-alive', 'broken-storybook'])('opening %s shows its own room, and Escape brings focus back', async (id) => {
    await enter()
    tray(id).focus()
    fireEvent.click(tray(id))
    for (let i = 0; i < 20 && !document.querySelector('[data-activity-view]'); i++) await flush(10)
    expect(document.querySelectorAll('[data-activity-location]')).toHaveLength(1)
    expect(document.querySelector(`[data-location="${id}"]`)).not.toBeNull()
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush()
    expect(document.querySelector('[data-activity-view]')).toBeNull()
    expect(tray(id)).toHaveFocus()
  })

  it.each(TEST_STAGES.map((s) => [s.name, s] as const))('lays out at the %s stage, with the AudioControls corner free', async (_n, stage) => {
    await enter({ stage })
    expect(document.querySelectorAll('[data-hotspot]').length).toBe(3 + 1 + midnightAthenaeumSpec.discoverables.length)
    expect(document.querySelector('[data-tray]')?.closest('[class*="right-[84px]"]')).not.toBeNull()
  })

  it('Still scene and lite keep every control; Still runs no loops; level 3 shows the page-birds', async () => {
    await enter({ still: true, lite: true, level: 3 })
    const stage = document.querySelector('[data-realm-stage]')
    expect(stage).toHaveAttribute('data-still', 'true')
    expect(stage?.innerHTML).not.toMatch(/animate-/)
    expect(document.querySelector('[data-page-birds]')).not.toBeNull()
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
