import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { audioManager } from '@core/audio'
import { useProgressStore } from '@core/progress/progressStore'
import { resetStillSceneForTests, setStillScene } from '@core/realm/hooks/useRealmMotion'
import { TEST_STAGES, installResizeObserver, setReducedMotion, setWindow, trackListeners } from '@core/realm/testKit'

import { ENTRANCE_CAPTIONS, FULL_S, HEARTH_ENTRY_MAX_MS, LANTERNS, SOUND_CUES } from '../entrance/entranceTimeline'
import Scene from '../scene'
import { hearthArrival } from './arrival'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())
// These tests are about the entrance; the shell's shared soundscape is covered elsewhere.
vi.mock('@/hooks/useSoundscape', () => ({ useSoundscape: () => undefined }))

// The whole illustrated hub renders under the entrance in every test (the Thornveil precedent).
vi.setConfig({ testTimeout: 30_000 })

const REALM = 'hollow-hearth'
const mode = () => document.querySelector('[data-hh-entry]')?.getAttribute('data-hh-entry') ?? null
const leaving = () => document.querySelector('[data-hh-entry]')?.getAttribute('data-hh-leaving') ?? null
const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

/** Every sound the entrance starts, so tests can check that each one is stopped. */
let handles: { event: string; stop: ReturnType<typeof vi.fn> }[] = []
let unlocked = false

function Leave() {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      data-test-leave=""
      onClick={() => {
        void navigate('/atlas')
      }}
    >
      Leave
    </button>
  )
}

/** The realm's real scene (RealmShell), at the laptop stage, on its real route. */
const renderScene = () => {
  setWindow(TEST_STAGES[0].width, TEST_STAGES[0].height)
  installResizeObserver()
  return render(
    <MemoryRouter initialEntries={[`/realm/${REALM}`]}>
      <Routes>
        <Route path="/realm/:realmId" element={<Scene />} />
        <Route path="/atlas" element={<p>Atlas page</p>} />
      </Routes>
      <Leave />
    </MemoryRouter>,
  )
}

/** Mount, then let the first animation frame start the schedule. */
async function enter() {
  const view = renderScene()
  await flush(20)
  return view
}

beforeEach(() => {
  vi.useFakeTimers()
  setReducedMotion(false)
  resetStillSceneForTests()
  hearthArrival.resetForTests()
  useProgressStore.getState().resetProgress()
  handles = []
  unlocked = true
  vi.spyOn(audioManager, 'isUnlocked').mockImplementation(() => unlocked)
  vi.spyOn(audioManager, 'unlock').mockImplementation(() => {
    unlocked = true
  })
  vi.spyOn(audioManager, 'playSfxHandle').mockImplementation((event) => {
    const h = { event, stop: vi.fn() }
    handles.push(h)
    return h
  })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const stillPlaying = () => handles.filter((h) => h.stop.mock.calls.length === 0)

describe('every entry plays the full cinematic (decision A4)', () => {
  it('plays over the real village street, with eight detailed floating lanterns, the mansion and its door', async () => {
    await enter()
    expect(mode()).toBe('full')
    expect(document.querySelector('[data-realm-transition]')).toHaveAttribute('aria-hidden', 'true')
    expect(document.querySelectorAll('[data-hh-lantern]')).toHaveLength(8)
    // Each lantern is a framed antique lantern with a halo, a beam, a pool of light and its own awakening.
    expect(document.querySelectorAll('[data-hh-lantern-body]')).toHaveLength(8)
    expect(document.querySelectorAll('[data-hh-awakening]')).toHaveLength(8)
    expect(document.querySelectorAll('[data-hh-beam]')).toHaveLength(8)
    expect(document.querySelectorAll('[data-hh-pool]')).toHaveLength(8)
    // They float freely: no posts, chains or strings anywhere in the entrance.
    expect(document.querySelector('[data-hh-lantern-post], [data-hh-chain]')).toBeNull()
    expect(document.querySelectorAll('[data-hh-door-panel]')).toHaveLength(2)
    expect(document.querySelector('[data-hh-entry] [data-house]')).not.toBeNull()
    expect(document.querySelector('[data-hh-mansion]')).not.toBeNull()
    expect(document.querySelector('[data-hh-door-panel]')).not.toBeNull()
    // The outdoor street is mounted under it from the start, washed green-blue.
    expect(document.querySelector('[data-hh-env]')).not.toBeNull()
    expect(document.querySelector('[data-hh-arrival]')).toHaveAttribute('data-hh-arrival', 'covered')
    expect(document.querySelector('[data-play-plane]')).toHaveAttribute('inert')
  })

  it('a saved seen flag never suppresses it, and the entrance never writes the flag', async () => {
    useProgressStore.getState().markEntranceSeen(REALM)
    const markSpy = vi.spyOn(useProgressStore.getState(), 'markEntranceSeen')
    const first = await enter()
    expect(mode()).toBe('full')
    await flush(FULL_S * 1000 + 100)
    expect(mode()).toBeNull()
    first.unmount()
    // A later visit, and a browser refresh (a fresh mount), play it again from the beginning.
    await enter()
    expect(mode()).toBe('full')
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
    await flush(500)
    expect(markSpy).not.toHaveBeenCalled()
    expect(useProgressStore.getState().entranceSeen[REALM]).toBe(true)
  })

  it('with no saved flag it plays too, and leaves the flag false on every ending', async () => {
    await enter()
    await flush(FULL_S * 1000 + 100)
    expect(mode()).toBeNull()
    expect(useProgressStore.getState().entranceSeen[REALM]).toBe(false)
  })

  it('ends by itself at 14 s, before the 15 s HH1 cap, and hands the hub its full green-blue wash', async () => {
    await enter()
    await flush(FULL_S * 1000 - 100)
    expect(mode()).toBe('full')
    await flush(200)
    expect(mode()).toBeNull()
    expect(HEARTH_ENTRY_MAX_MS).toBe(15_000)
    expect(document.querySelector('[data-hh-arrival]')).toHaveAttribute('data-hh-arrival', 'arrived')
    expect(document.querySelectorAll('[data-hh-wash]')).toHaveLength(3)
    expect(document.querySelector('[data-hub-door-glow]')).not.toBeNull()
    // Played to its end: no dim veil is needed.
    expect(document.querySelector('[data-hh-dim-veil]')).toBeNull()
    // The identity bloom is over by 12 s and the wash leaves.
    await flush(12_100)
    expect(document.querySelector('[data-hh-arrival]')).toBeNull()
  })

  it('reads one caption per beat in a polite live region outside the aria-hidden layer', async () => {
    await enter()
    const caption = document.querySelector('[data-hh-caption]')
    expect(caption).toHaveAttribute('role', 'status')
    expect(caption).toHaveAttribute('aria-live', 'polite')
    expect(caption?.closest("[aria-hidden='true']")).toBeNull()
    await flush(500)
    expect(caption).toHaveTextContent(ENTRANCE_CAPTIONS[0].text)
    await flush(ENTRANCE_CAPTIONS[6].at * 1000)
    expect(caption).toHaveTextContent(ENTRANCE_CAPTIONS[6].text)
    expect(document.querySelector('[data-hh-scene-label]')?.textContent).toMatch(/lanterns glow one by one/)
  })
})

describe('Skip and dismissal (decisions B5, B6)', () => {
  it('has a visible 44 px Skip button outside the aria-hidden layer that ends it at once, with a 0.4 s hand-over', async () => {
    await enter()
    const skip = screen.getByRole('button', { name: 'Skip' })
    expect(skip.closest("[aria-hidden='true']")).toBeNull()
    expect(skip.className).toMatch(/min-h-touch-min/)
    expect(skip.className).toMatch(/min-w-touch-min/)
    expect(skip.className).toMatch(/focus-visible:outline/)
    await flush(2000)
    fireEvent.click(skip)
    await flush()
    expect(leaving()).toBe('true')
    await flush(390)
    expect(mode()).toBe('full')
    await flush(20)
    expect(mode()).toBeNull()
    // The dim veil starts at the entrance's brightness, so nothing jumps.
    const veil = document.querySelector('[data-hh-dim-veil]')
    expect(Number(veil?.getAttribute('data-hh-dim-veil'))).toBeGreaterThan(0.6)
  })

  it('a key press in the first 0.8 s is ignored, and the shell’s listener never sees it', async () => {
    await enter()
    fireEvent.keyDown(window, { key: 'Enter' })
    fireEvent.pointerDown(window)
    await flush(500)
    expect(mode()).toBe('full')
    expect(leaving()).toBe('false')
  })

  it('Escape ends it at once, even in the first moment', async () => {
    await enter()
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush(450)
    expect(mode()).toBeNull()
  })

  it('Tab never ends it, so a keyboard user can reach Skip', async () => {
    await enter()
    await flush(3000)
    for (let i = 0; i < 4; i++) fireEvent.keyDown(window, { key: 'Tab' })
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
    await flush(500)
    expect(mode()).toBe('full')
    expect(leaving()).toBe('false')
  })

  it('the press that unlocks audio does not end it; a later press does', async () => {
    unlocked = false
    await enter()
    await flush(3000)
    fireEvent.pointerDown(document.body)
    await flush(500)
    expect(audioManager.unlock).toHaveBeenCalledTimes(1)
    expect(mode()).toBe('full')
    fireEvent.pointerDown(document.body)
    await flush(450)
    expect(mode()).toBeNull()
  })

  it('the grace period never blocks a legitimate later dismissal, by key or pointer', async () => {
    await enter()
    await flush(900)
    fireEvent.keyDown(window, { key: 'Enter' })
    await flush(450)
    expect(mode()).toBeNull()
    cleanup()
    await enter()
    await flush(900)
    fireEvent.pointerDown(document.body)
    await flush(450)
    expect(mode()).toBeNull()
  })
})

describe('entrance sound (decisions A3, B5)', () => {
  it('plays the lantern chimes on time, one per lantern, then the light from the door', async () => {
    await enter()
    await flush(7000)
    expect(handles.map((h) => h.event)).toEqual(SOUND_CUES.slice(0, LANTERNS.length).map((c) => c.event))
    await flush(16_000)
    expect(handles).toHaveLength(SOUND_CUES.length)
  })

  it.each([
    ['Skip', () => fireEvent.click(screen.getByRole('button', { name: 'Skip' }))],
    ['a key press', () => fireEvent.keyDown(window, { key: 'Enter' })],
    ['a pointer press', () => fireEvent.pointerDown(document.body)],
    ['a route change', () => fireEvent.click(document.querySelector<HTMLElement>('[data-test-leave]') ?? document.body)],
  ])('%s stops every entrance sound at once, and no cue plays later', async (_name, act1) => {
    await enter()
    await flush(4500)
    expect(stillPlaying().length).toBeGreaterThan(0)
    act1()
    await flush()
    expect(stillPlaying()).toEqual([])
    const count = handles.length
    await flush(25_000)
    expect(handles).toHaveLength(count)
  })

  it('unmount stops every sound and leaves no timer or listener, over 10 runs', async () => {
    const timers = vi.getTimerCount()
    const listeners = trackListeners()
    try {
      for (let i = 0; i < 10; i++) {
        const view = await enter()
        await flush(1000 + i * 500)
        view.unmount()
        expect(stillPlaying()).toEqual([])
      }
      expect(listeners.net()).toBe(0)
    } finally {
      listeners.restore()
    }
    expect(vi.getTimerCount()).toBe(timers)
    expect(document.querySelector('[data-hh-entrance-ui]')).toBeNull()
  })

  it('is complete with audio muted: every beat still draws and captions', async () => {
    vi.mocked(audioManager.playSfxHandle).mockImplementation(() => ({ stop: () => undefined }))
    await enter()
    await flush(ENTRANCE_CAPTIONS[6].at * 1000 + 200)
    expect(document.querySelector('[data-hh-caption]')).toHaveTextContent(ENTRANCE_CAPTIONS[6].text)
    expect(document.querySelectorAll('[data-hh-lantern]')).toHaveLength(8)
  })
})

describe('Still scene and reduced motion (decision A6)', () => {
  it('Still scene plays the 1.8 s static fade, with no motion, no sound and no flag', async () => {
    setStillScene(true)
    await enter()
    expect(mode()).toBe('still')
    expect(document.querySelector('[data-hh-cinematic]')).toHaveAttribute('data-hh-cinematic', 'still')
    expect(document.querySelector('[data-hh-motes]')).toBeNull()
    expect(document.querySelector('[data-hh-cinematic] [class*="animate-"]')).toBeNull()
    expect(document.querySelector('[data-hh-caption]')).toHaveTextContent(ENTRANCE_CAPTIONS[6].text)
    await flush(1700)
    expect(mode()).toBe('still')
    await flush(150)
    expect(mode()).toBeNull()
    expect(handles).toHaveLength(0)
    expect(useProgressStore.getState().entranceSeen[REALM]).toBe(false)
  })

  it('reduced motion counts as Still scene, and any press still ends it', async () => {
    setReducedMotion(true)
    await enter()
    expect(mode()).toBe('still')
    fireEvent.keyDown(window, { key: 'Enter' })
    await flush()
    expect(mode()).toBeNull()
  })
})
