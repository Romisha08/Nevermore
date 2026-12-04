import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { resetStillSceneForTests, setStillScene } from '@core/realm/hooks/useRealmMotion'
import { TEST_STAGES, installResizeObserver, setReducedMotion, setWindow, trackListeners } from '@core/realm/testKit'

import { entryLengthMs, THORNVEIL_ENTRY_MAX_MS } from '../entrance/entranceTimeline'
import Scene from '../scene'
import { SKIP_LABEL } from './ThornveilEntrance'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())
// These tests are about the entrance. The shell's shared soundscape fades the realm's sound out
// with its own timers after unmount; ThornveilConservatory.scene.test.tsx covers that teardown.
vi.mock('@/hooks/useSoundscape', () => ({ useSoundscape: () => undefined }))

const REALM = 'thornveil-conservatory'
const seen = () => useProgressStore.getState().entranceSeen[REALM]
const mode = () => document.querySelector('[data-thornveil-entry]')?.getAttribute('data-thornveil-entry') ?? null
const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}
/** The realm's real scene (RealmShell) at the laptop stage. */
const renderScene = () => {
  setWindow(TEST_STAGES[0].width, TEST_STAGES[0].height)
  installResizeObserver()
  return render(
    <MemoryRouter>
      <Scene />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  setReducedMotion(false)
  resetStillSceneForTests()
  useProgressStore.getState().resetProgress()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('the first entry', () => {
  it('plays the full cinematic over the realm scene, then hands off and marks it seen', async () => {
    renderScene()
    await flush()
    expect(mode()).toBe('full')
    expect(document.querySelector('[data-realm-transition]')).toHaveAttribute('aria-hidden', 'true')
    expect(document.querySelector('[data-thornveil-gate]')).not.toBeNull()
    expect(document.querySelectorAll('[data-thornveil-panel]')).toHaveLength(2)
    expect(document.querySelectorAll('[data-thornveil-petal]').length).toBeGreaterThanOrEqual(20)
    expect(seen()).toBe(false)
    await flush(entryLengthMs('full'))
    expect(mode()).toBeNull()
    expect(seen()).toBe(true)
    expect(screen.getByRole('heading', { name: 'The Thornveil Conservatory' })).toBeInTheDocument()
  })

  it('describes each stage in a polite live region outside the aria-hidden layer', async () => {
    renderScene()
    await flush()
    const caption = document.querySelector('[data-thornveil-caption]')
    expect(caption).toHaveAttribute('role', 'status')
    expect(caption).toHaveAttribute('aria-live', 'polite')
    expect(caption?.closest("[aria-hidden='true']")).toBeNull()
    expect(caption?.textContent).toBe('')
    await flush(1000)
    expect(caption).toHaveTextContent('A great gate, wrapped in thorns, comes closer.')
    await flush(6000)
    expect(caption).toHaveTextContent('The gate swings open.')
  })

  it('has a 44 px Skip button that ends it at once and marks it seen', async () => {
    renderScene()
    await flush()
    const skip = screen.getByRole('button', { name: SKIP_LABEL })
    expect(skip.closest("[aria-hidden='true']")).toBeNull()
    expect(skip.className).toMatch(/min-h-touch-min/)
    expect(skip.className).toMatch(/min-w-touch-min/)
    fireEvent.click(skip)
    await flush()
    expect(mode()).toBeNull()
    expect(seen()).toBe(true)
  })

  it('any key skips it', async () => {
    renderScene()
    await flush()
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush()
    expect(mode()).toBeNull()
    expect(screen.queryByRole('button', { name: SKIP_LABEL })).toBeNull()
  })

  it('does not mark it seen while it is still playing', async () => {
    renderScene()
    await flush(3000)
    expect(mode()).toBe('full')
    expect(seen()).toBe(false)
  })
})

describe('other entries', () => {
  it('a repeat entry plays the short version and ends sooner', async () => {
    useProgressStore.getState().markEntranceSeen(REALM)
    renderScene()
    await flush()
    expect(mode()).toBe('short')
    await flush(entryLengthMs('short'))
    expect(mode()).toBeNull()
  })

  it('Still scene shows the opened gate without motion and leaves the flag false', async () => {
    setStillScene(true)
    renderScene()
    await flush()
    expect(mode()).toBe('still')
    expect(document.querySelector('[data-thornveil-drift]')).toBeNull()
    expect(document.querySelector('[data-thornveil-mote]')).toBeNull()
    expect(document.querySelector('[data-thornveil-pulse]')).toBeNull()
    await flush(entryLengthMs('still'))
    expect(mode()).toBeNull()
    expect(seen()).toBe(false)
  })

  it('reduced motion counts as Still scene', async () => {
    setReducedMotion(true)
    renderScene()
    await flush()
    expect(mode()).toBe('still')
  })
})

describe('clean-up', () => {
  it('leaving part-way stops every timer and listener', async () => {
    const timers = vi.getTimerCount()
    const listeners = trackListeners()
    try {
      for (let i = 0; i < 5; i++) {
        useProgressStore.getState().resetProgress()
        const view = renderScene()
        await flush(2000)
        view.unmount()
      }
      expect(listeners.net()).toBe(0)
    } finally {
      listeners.restore()
    }
    expect(vi.getTimerCount()).toBe(timers)
    expect(document.querySelector('[data-thornveil-entrance-ui]')).toBeNull()
  })

  it('never outlasts the shell cap', async () => {
    renderScene()
    await flush(THORNVEIL_ENTRY_MAX_MS)
    expect(mode()).toBeNull()
  })
})
