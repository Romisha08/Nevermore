import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { CELEBRATE_MS } from '@core/realm/hooks/useActivityRun'
import { resetStillSceneForTests } from '@core/realm/hooks/useRealmMotion'
import { resetDetailForTests } from '@core/realm/performance'
import { TEST_STAGES, installResizeObserver, setReducedMotion, setPageHidden, trackListeners } from '@core/realm/testKit'
import type { RealmSceneSpec } from '@core/realm/types'

import { fixtureSpec } from './__fixtures__/fixtureRealm'
import { renderRealm } from './__fixtures__/renderRealm'
import { chromeShare } from './hudLayout'
import { REVEAL_MS } from './useRealmShell'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())
const audio = vi.hoisted(() => ({ set: vi.fn(() => 7), release: vi.fn() }))
vi.mock('@core/audio/soundscape', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@core/audio/soundscape')>()),
  setSoundscape: audio.set,
  releaseSoundscape: audio.release,
}))

const REALM = 'whispering-wilds'
const [PATHS, FIREFLIES, RIDDLES] = fixtureSpec.activities

beforeEach(() => {
  vi.useFakeTimers()
  useProgressStore.getState().resetProgress()
  resetStillSceneForTests()
  resetDetailForTests()
  setReducedMotion(false)
  setPageHidden(false)
  installResizeObserver()
  audio.set.mockClear()
  audio.release.mockClear()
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

const mount = (spec: RealmSceneSpec = fixtureSpec) => renderRealm(spec)

/** The tray button (the scene hotspot shares its name once the lantern is lit). */
const tray = (title: string) => {
  const id = fixtureSpec.activities.find((a) => a.title === title)?.id ?? title
  const el = document.querySelector<HTMLButtonElement>(`[data-tray="${id}"]`)
  if (!el) throw new Error(`no tray button for ${title}`)
  return el
}
const lanterns = () => document.querySelector('[data-lanterns] .sr-only')?.textContent
const live = () => document.querySelector('[data-live-announcer]')?.textContent

/** Mounts and skips the entry transition with a key press. */
async function enter(spec?: RealmSceneSpec) {
  const view = mount(spec)
  fireEvent.keyDown(window, { key: 'Enter' })
  await flush()
  return view
}

/** Opens an activity from the tray and plays all its rounds. */
async function play(title: string) {
  fireEvent.click(tray(title))
  await flush()
  for (let i = 0; i < 4; i++) {
    fireEvent.click(screen.getByRole('button', { name: 'Place it here' }))
    await flush(CELEBRATE_MS)
  }
  await flush(REVEAL_MS)
}

describe('RealmShell entry (REQ-R01-07, R01-08)', () => {
  it('a key press skips the entry transition', async () => {
    mount()
    expect(document.querySelector('[data-realm-transition]')).not.toBeNull()
    fireEvent.keyDown(window, { key: ' ' })
    await flush()
    expect(document.querySelector('[data-realm-transition]')).toBeNull()
  })

  it('the entry never holds the child for more than 2.5 s, even if the realm transition never ends', async () => {
    const endless: RealmSceneSpec = { ...fixtureSpec, Transition: () => <div data-endless="" /> }
    mount(endless)
    await flush(2499)
    expect(document.querySelector('[data-realm-transition]')).not.toBeNull()
    await flush(1)
    expect(document.querySelector('[data-realm-transition]')).toBeNull()
  })

  it('greets a first visit with one line, through the single live region and a bubble', async () => {
    await enter()
    expect(document.querySelectorAll('[aria-live]')).toHaveLength(1)
    expect(live()).toBe('Guide: Hello! Welcome to the test realm.')
    expect(document.querySelector('[data-speech-bubble]')).toHaveTextContent('Hello! Welcome to the test realm.')
  })

  it('the character button repeats the last line', async () => {
    await enter()
    fireEvent.click(screen.getByRole('button', { name: 'Hide message' }))
    expect(document.querySelector('[data-speech-bubble]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Guide. Hear it again' }))
    await flush()
    expect(document.querySelector('[data-speech-bubble]')).toHaveTextContent('Hello! Welcome to the test realm.')
  })

  it('never records a visit itself, so arriving from the Atlas does not mark it twice', async () => {
    const markVisited = vi.fn()
    useProgressStore.setState({ markVisited })
    await enter()
    expect(markVisited).not.toHaveBeenCalled()
  })
})

describe('RealmShell activities (REQ-R02, R03, R05)', () => {
  it('opens and closes an activity with the keyboard, and gives focus back to the opener', async () => {
    // Real timers: user-event's async wrapper waits on a timer the fake clock never runs.
    vi.useRealTimers()
    const u = userEvent.setup()
    mount()
    fireEvent.keyDown(window, { key: 'Enter' })
    tray('Paths').focus()
    await u.keyboard('{Enter}')
    expect(await screen.findByRole('region', { name: 'Paths' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Paths' })).toHaveFocus()
    expect(useProgressStore.getState().activity[REALM].discovered).toContain(PATHS.id)
    await u.keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: 'Paths' })).toBeNull()
    expect(tray('Paths')).toHaveFocus()
  })

  it('four rounds complete the activity once and light its lantern', async () => {
    const complete = vi.spyOn(useProgressStore.getState(), 'completeChallenge')
    await enter()
    expect(lanterns()).toBe('No lanterns are lit.')
    await play('Paths')
    expect(complete).toHaveBeenCalledTimes(1)
    expect(complete).toHaveBeenCalledWith(REALM, PATHS.id)
    expect(lanterns()).toBe('One lantern is lit.')
    expect(tray('Paths')).toHaveAccessibleName('Paths, lantern lit. A small test game.')
    expect(document.querySelector('[data-env]')).toHaveAttribute('data-level', '1')
  })

  it('the second completed activity wakes the finale exactly once', async () => {
    useProgressStore.getState().completeChallenge(REALM, PATHS.id)
    await enter()
    await play('Fireflies')
    expect(document.querySelectorAll('[data-finale]')).toHaveLength(1)
    expect(useProgressStore.getState().activity[REALM].finaleSeen).toBe(true)
    await flush(8000)
    expect(document.querySelector('[data-finale]')).toBeNull()
    await play('Riddles')
    expect(document.querySelector('[data-finale]')).toBeNull()
    expect(lanterns()).toBe('Three lanterns are lit.')
  })

  it('after a reload it shows the saved state, with no greeting and no finale replay', async () => {
    const store = useProgressStore.getState()
    store.completeChallenge(REALM, PATHS.id)
    store.completeChallenge(REALM, FIREFLIES.id)
    store.markActivityDiscovered(REALM, RIDDLES.id)
    store.markFinaleSeen(REALM)
    await enter()
    expect(lanterns()).toBe('Two lanterns are lit.')
    expect(document.querySelector('[data-env]')).toHaveAttribute('data-level', '2')
    expect(document.querySelector(`[data-hotspot="${RIDDLES.id}"]`)).toHaveAttribute('data-state', 'discovered')
    expect(document.querySelector('[data-speech-bubble]')).toBeNull()
    await flush(10_000)
    expect(document.querySelector('[data-finale]')).toBeNull()
    expect(screen.getByRole('button', { name: 'Watch the finale again' })).toBeInTheDocument()
  })

  it('with the Still scene on, a full round still shows feedback shapes and captions', async () => {
    await enter()
    fireEvent.click(screen.getByRole('button', { name: 'Still scene' }))
    expect(document.querySelector('[data-realm-stage]')).toHaveAttribute('data-still', 'true')
    fireEvent.click(tray('Paths'))
    await flush()
    fireEvent.click(screen.getByRole('button', { name: 'Try this one' }))
    await flush()
    const notYet = document.querySelector('[data-feedback="notYet"]')
    expect(notYet?.querySelector('[data-glyph="thinking"]')).not.toBeNull()
    expect(notYet?.textContent).not.toBe('')
    fireEvent.click(screen.getByRole('button', { name: 'Place it here' }))
    await flush()
    const fit = document.querySelector('[data-feedback="fit"]')
    expect(fit?.querySelector('[data-glyph]')).not.toBeNull()
    expect(fit?.textContent).not.toBe('')
    expect(document.querySelector('[data-realm-stage]')?.innerHTML).not.toMatch(/animate-/)
  })

  it('Back to the Atlas leads to the Atlas', async () => {
    await enter()
    fireEvent.click(screen.getByRole('button', { name: 'Back to the Atlas' }))
    await flush(400)
    expect(screen.getByText('Atlas page')).toBeInTheDocument()
  })
})

describe('RealmShell resources (REQ-R07-01, R09-08, R02-07)', () => {
  it('claims the realm soundscape on mount and releases it on unmount', async () => {
    const view = await enter()
    expect(audio.set).toHaveBeenCalled()
    view.unmount()
    expect(audio.release).toHaveBeenCalledWith(7)
  })

  it('mounting and unmounting 10 times leaves no listeners or timers behind', async () => {
    const before = vi.getTimerCount()
    const listeners = trackListeners()
    try {
      for (let i = 0; i < 10; i++) {
        const view = await enter()
        fireEvent.click(tray('Paths'))
        await flush()
        view.unmount()
      }
      expect(listeners.net()).toBe(0)
    } finally {
      listeners.restore()
    }
    expect(vi.getTimerCount()).toBe(before)
  })

  it('the HUD covers at most 18% of a 1366 × 768 screen', () => {
    expect(chromeShare({ width: 1366, height: 768 })).toBeLessThanOrEqual(0.18)
  })

  it.each(TEST_STAGES.map((s) => [s.name, s] as const))('renders at the %s stage with every control reachable', async (_name, stage) => {
    renderRealm(fixtureSpec, { stage })
    fireEvent.keyDown(window, { key: 'Enter' })
    await flush()
    expect(window.innerWidth).toBe(stage.width)
    expect(screen.getByRole('button', { name: 'Back to the Atlas' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
    expect(document.querySelectorAll('[data-hotspot]').length).toBeGreaterThanOrEqual(3)
  })

  it('renderRealm sets the saved level, Still scene and lite detail', async () => {
    renderRealm(fixtureSpec, { level: 2, still: true, lite: true })
    fireEvent.keyDown(window, { key: 'Enter' })
    await flush()
    const stage = document.querySelector('[data-realm-stage]')
    expect(stage).toHaveAttribute('data-still', 'true')
    expect(stage).toHaveAttribute('data-detail', 'lite')
    expect(document.querySelector('[data-env]')).toHaveAttribute('data-level', '2')
    expect(document.querySelector('[data-finale]')).toBeNull()
  })
})
