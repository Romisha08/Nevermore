import { useEffect } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { NavigateFunction } from 'react-router-dom'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { audioManager } from '@core/audio'
import { useProgressStore } from '@core/progress/progressStore'
import { resetStillSceneForTests, setStillScene } from '@core/realm/hooks/useRealmMotion'
import { installResizeObserver, setReducedMotion, setWindow, TEST_STAGES, trackListeners } from '@core/realm/testKit'
import type { SfxEvent, SfxHandle } from '@core/types/audio'

import { ATELIER_ENTRY_MAX_MS, ENTRANCE_CAPTIONS, SOUND_CUES } from '../entrance/entranceTimeline'
import Scene from '../scene'

import { SKIP_LABEL } from './AtelierEntrance'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())
// The realm shell claims a soundscape; its shared fade timers are not part of the entrance.
vi.mock('@/hooks/useSoundscape', () => ({ useSoundscape: () => undefined }))

// Spec 04 PA1 "The Living Brushes" (design §5.5.1): first entry, repeat, Still, skip, the
// seen flag, captions, and that every entrance sound stops at once on Skip, an ending key or
// press, leaving the kingdom, or unmount, with no cue firing afterwards.

const REALM = 'peculiar-atelier'

/** Sound ids the entrance started and has not stopped (the fake handles below). */
const live = new Set<number>()
let started: SfxEvent[] = []
let nextId = 1

function fakeHandles() {
  return vi.spyOn(audioManager, 'playSfxHandle').mockImplementation((event: SfxEvent): SfxHandle => {
    const id = nextId++
    live.add(id)
    started.push(event)
    return {
      stop: () => {
        live.delete(id)
      },
    }
  })
}

let navigate: NavigateFunction | null = null
function Navigator() {
  const nav = useNavigate()
  useEffect(() => {
    navigate = nav
  }, [nav])
  return null
}

function renderRealm() {
  return render(
    <MemoryRouter initialEntries={[`/realm/${REALM}`]}>
      <Navigator />
      <Routes>
        <Route path={`/realm/${REALM}`} element={<Scene />} />
        <Route path="/atlas" element={<p>The Atlas</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

async function advance(ms: number) {
  await act(async () => {
    vi.advanceTimersByTime(ms)
    await Promise.resolve()
  })
}

/** One fake animation frame: the entrance's schedule starts on the first frame after mount. */
const FRAME_MS = 16

/** Renders the realm and runs its first frame, so times below count from where the picture starts. */
async function renderStarted() {
  const view = renderRealm()
  await advance(FRAME_MS)
  return view
}

const entry = () => document.querySelector<HTMLElement>('[data-atelier-entry]')
const caption = () => document.querySelector('[data-atelier-caption]')?.textContent ?? ''
const seen = () => useProgressStore.getState().entranceSeen[REALM]

beforeEach(() => {
  vi.useFakeTimers()
  setWindow(TEST_STAGES[0].width, TEST_STAGES[0].height)
  installResizeObserver()
  setReducedMotion(false)
  resetStillSceneForTests()
  useProgressStore.getState().resetProgress()
  live.clear()
  started = []
  navigate = null
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
  resetStillSceneForTests()
})

describe('first entry: The Living Brushes', () => {
  it('plays the full cinematic over the kingdom, with five brushes, the veil and the doorway', () => {
    fakeHandles()
    renderRealm()
    expect(entry()?.dataset.atelierEntry).toBe('full')
    expect(document.querySelector('[data-atelier-veil]')).not.toBeNull()
    expect(document.querySelector('[data-atelier-frame]')).not.toBeNull()
    expect(document.querySelectorAll('[data-atelier-brush]')).toHaveLength(5)
    expect(document.querySelectorAll('[data-atelier-stroke]').length).toBeGreaterThanOrEqual(8)
    // The real workshop is mounted underneath from the start; the placeholder page is gone.
    expect(document.querySelector('[data-atelier-env]')).not.toBeNull()
    expect(document.querySelector('[data-realm-placeholder]')).toBeNull()
  })

  it('reads one line per beat to screen readers, outside the aria-hidden layer', async () => {
    fakeHandles()
    await renderStarted()
    // The realm shell has its own polite region too; the entrance's lines go to its own.
    const region = document.querySelector('[data-atelier-caption]') as HTMLElement
    expect(region).toHaveAttribute('role', 'status')
    expect(region.closest('[aria-hidden="true"]')).toBeNull()
    let now = 0
    for (const c of ENTRANCE_CAPTIONS) {
      const target = c.at * 1000 + 1
      await advance(target - now)
      now = target
      expect(caption()).toBe(c.text)
    }
  })

  it('schedules nothing before the first frame, so the captions, sounds and end follow the picture', async () => {
    fakeHandles()
    renderRealm()
    await advance(0)
    expect(caption()).toBe('')
    expect(started).toHaveLength(0)
    await advance(FRAME_MS)
    // The first caption's 0 ms timer is set inside that frame; fake timers run it 1 ms later.
    await advance(1)
    expect(caption()).toBe(ENTRANCE_CAPTIONS[0].text)
  })

  it('starts the nine cues on time and ends by itself at 6.5 s with every sound stopped', async () => {
    fakeHandles()
    await renderStarted()
    await advance(6499)
    expect(started).toEqual(SOUND_CUES.map((c) => c.event))
    expect(entry()).not.toBeNull()
    await advance(1)
    expect(entry()).toBeNull()
    expect(live.size).toBe(0)
  })

  it('has a Skip button of at least 44 px, outside the aria-hidden layer, that ends it at once', async () => {
    fakeHandles()
    renderRealm()
    await advance(3000)
    const skip = screen.getByRole('button', { name: SKIP_LABEL })
    expect(skip.className).toContain('min-h-touch-min')
    expect(skip.className).toContain('min-w-touch-min')
    expect(skip.closest('[aria-hidden="true"]')).toBeNull()
    fireEvent.click(skip)
    await advance(0)
    expect(entry()).toBeNull()
  })

  it('is capped by the shell at 7.5 s', () => {
    expect(ATELIER_ENTRY_MAX_MS).toBe(7500)
  })
})

/** The full cinematic is on screen: brushes, paint and the veil, and not the old shutter. */
function expectFullCinematic() {
  expect(entry()?.dataset.atelierEntry).toBe('full')
  expect(document.querySelectorAll('[data-atelier-brush]')).toHaveLength(5)
  expect(document.querySelectorAll('[data-atelier-stroke]').length).toBeGreaterThanOrEqual(8)
  expect(document.querySelector('[data-atelier-veil]')).not.toBeNull()
  expect(document.querySelector('[data-atelier-shutter]')).toBeNull()
}

describe('every entry plays The Living Brushes from the beginning (owner decision)', () => {
  it('a return visit after the full cinematic plays it again, from the start, with all nine cues', async () => {
    fakeHandles()
    const first = await renderStarted()
    await advance(6500)
    expect(entry()).toBeNull()
    first.unmount()
    started = []
    await renderStarted()
    expectFullCinematic()
    await advance(1)
    // From the beginning: the first line, not the welcome line of a short transition.
    expect(caption()).toBe(ENTRANCE_CAPTIONS[0].text)
    await advance(6400)
    expect(started).toEqual(SOUND_CUES.map((c) => c.event))
    expect(entry()).not.toBeNull()
    await advance(700)
    expect(entry()).toBeNull()
    expect(live.size).toBe(0)
  })

  it('leaving for the Atlas and coming back plays it again, after Skip or part-way', async () => {
    fakeHandles()
    const view = renderRealm()
    await advance(2000)
    fireEvent.click(screen.getByRole('button', { name: SKIP_LABEL }))
    await advance(0)
    act(() => {
      void navigate?.('/atlas')
    })
    await advance(0)
    act(() => {
      void navigate?.(`/realm/${REALM}`)
    })
    await advance(FRAME_MS)
    expectFullCinematic()
    // Part-way this time, then back again.
    await advance(3000)
    act(() => {
      void navigate?.('/atlas')
    })
    await advance(0)
    act(() => {
      void navigate?.(`/realm/${REALM}`)
    })
    await advance(FRAME_MS)
    expectFullCinematic()
    view.unmount()
  })

  it('a page refresh with a saved seen flag (from an older build) still plays the full cinematic', async () => {
    fakeHandles()
    // A refresh is a fresh mount over the persisted save; an older build may have set the flag.
    useProgressStore.getState().markEntranceSeen(REALM)
    await renderStarted()
    expectFullCinematic()
    await advance(1)
    expect(caption()).toBe(ENTRANCE_CAPTIONS[0].text)
  })

  it('neither writes nor depends on the seen flag, on any ending', async () => {
    fakeHandles()
    const view = await renderStarted()
    await advance(6500)
    expect(seen()).toBe(false)
    view.unmount()
    renderRealm()
    await advance(1500)
    fireEvent.keyDown(window, { key: 'Enter' })
    await advance(0)
    expect(seen()).toBe(false)
  })

  it('a remount in the middle starts one fresh schedule: no cue plays twice and none is left over', async () => {
    fakeHandles()
    const first = renderRealm()
    await advance(3000)
    first.unmount()
    await advance(0)
    expect(live.size).toBe(0)
    started = []
    await renderStarted()
    await advance(6499)
    // Exactly one run of the nine cues: the first mount's remaining cues never fire.
    expect(started).toEqual(SOUND_CUES.map((c) => c.event))
  })
})

describe('entrance audio stops at once (PA1)', () => {
  // Moments in the timeline: the scratches, the splashes, the drip and chuckle, the chuckle and reveal.
  const moments = [500, 2800, 4400, 5000]

  type Ender = 'Skip' | 'key press' | 'pointer press' | 'route change' | 'unmount'
  const enders: Record<Ender, (view: ReturnType<typeof renderRealm>) => void> = {
    Skip: () => {
      fireEvent.click(screen.getByRole('button', { name: SKIP_LABEL }))
    },
    'key press': () => {
      fireEvent.keyDown(window, { key: 'a' })
    },
    'pointer press': () => {
      fireEvent.pointerDown(document.body)
    },
    'route change': () => {
      act(() => {
        void navigate?.('/atlas')
      })
    },
    unmount: (view) => {
      view.unmount()
    },
  }

  for (const [name, end] of Object.entries(enders) as [Ender, (typeof enders)[Ender]][]) {
    it.each(moments)(`${name} at %i ms leaves no entrance sound playing and no cue to come`, async (at) => {
      fakeHandles()
      const view = renderRealm()
      await advance(at)
      expect(live.size).toBeGreaterThan(0)
      end(view)
      await advance(0)
      expect(live.size).toBe(0)
      const count = started.length
      await advance(10_000)
      expect(started).toHaveLength(count)
      expect(live.size).toBe(0)
      expect(entry()).toBeNull()
    })
  }

  it('a route change part-way leaves the kingdom at once', async () => {
    fakeHandles()
    renderRealm()
    await advance(2000)
    act(() => {
      void navigate?.('/atlas')
    })
    await advance(0)
    expect(screen.getByText('The Atlas')).toBeTruthy()
    expect(entry()).toBeNull()
  })

  it('survives 10 mount/unmount runs with no sound, timer or listener left behind', async () => {
    fakeHandles()
    const listeners = trackListeners()
    try {
      for (let run = 0; run < 10; run++) {
        const view = renderRealm()
        await advance(300 + run * 640)
        view.unmount()
        await advance(0)
        expect(live.size).toBe(0)
        expect(document.querySelector('[data-atelier-entrance-ui]')).toBeNull()
        useProgressStore.getState().resetProgress()
      }
      const count = started.length
      await advance(10_000)
      expect(started).toHaveLength(count)
      expect(listeners.net()).toBe(0)
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      listeners.restore()
    }
  })

  it('is complete with audio muted: every line still appears', async () => {
    act(() => {
      audioManager.setSfxMuted(true)
    })
    try {
      renderRealm()
      await advance(4400)
      expect(caption()).toBe(ENTRANCE_CAPTIONS[3].text)
      await advance(900)
      expect(caption()).toBe(ENTRANCE_CAPTIONS[4].text)
      await advance(1300)
      expect(entry()).toBeNull()
    } finally {
      act(() => {
        audioManager.setSfxMuted(false)
      })
    }
  })
})

describe('Still scene and reduced motion', () => {
  it('under Still scene shows only a 0.4 s fade: no brushes, paint or sound, and no flag', async () => {
    const spy = fakeHandles()
    setStillScene(true)
    await renderStarted()
    expect(entry()?.dataset.atelierEntry).toBe('still')
    expect(document.querySelector('[data-atelier-cinematic]')).toBeNull()
    await advance(400)
    expect(entry()).toBeNull()
    expect(spy).not.toHaveBeenCalled()
    expect(seen()).toBe(false)
  })

  it('follows prefers-reduced-motion like Still scene', async () => {
    const spy = fakeHandles()
    setReducedMotion(true)
    await renderStarted()
    expect(entry()?.dataset.atelierEntry).toBe('still')
    await advance(400)
    expect(entry()).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })
})
