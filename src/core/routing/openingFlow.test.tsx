import { createElement } from 'react'
import type { ReactNode } from 'react'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// ─── Mocks ───────────────────────────────────────────────────────────────────
// Integration tests for the whole opening flow (task F2). The real scenes,
// soundscape module, audio manager and progress store run together; only
// Howler (no real audio in jsdom) and Framer Motion (no animation) are mocked.

/** A stand-in for Howler's Howl that records play/stop/fade and whether it is playing. */
const howler = vi.hoisted(() => {
  interface Options {
    src: string[]
    volume?: number
    loop?: boolean
  }
  class FakeHowl {
    src: string
    loop: boolean
    vol: number
    playing = false
    unloaded = false
    fades: [number, number, number][] = []
    constructor(options: Options) {
      this.src = options.src[0] ?? ''
      this.loop = options.loop ?? false
      this.vol = options.volume ?? 1
      created.push(this)
    }
    play() {
      this.playing = true
      log.push(`play ${this.src}`)
      return 1
    }
    stop() {
      // Record how many *other* music tracks are still playing at this exact moment.
      const othersPlaying = created.filter((h) => h !== this && h.loop && h.playing && musicPaths.has(h.src)).length
      if (this.playing && musicPaths.has(this.src)) musicStops.push({ src: this.src, othersPlaying })
      this.playing = false
      log.push(`stop ${this.src}`)
    }
    unload() {
      this.unloaded = true
    }
    fade(from: number, to: number, ms: number) {
      this.fades.push([from, to, ms])
      this.vol = to
      return this
    }
    volume(v?: number) {
      if (v === undefined) return this.vol
      this.vol = v
      return this
    }
  }
  const created: FakeHowl[] = []
  const log: string[] = []
  const musicStops: { src: string; othersPlaying: number }[] = []
  const musicPaths = new Set<string>()
  return { FakeHowl, created, log, musicStops, musicPaths }
})
vi.mock('howler', () => ({ Howl: howler.FakeHowl }))

// Framer Motion stand-in: plain elements, no animation.
vi.mock('framer-motion', () => {
  const MOTION_PROPS = new Set(['animate', 'initial', 'transition', 'exit', 'onAnimationComplete', 'variants'])
  const make = (tag: string) =>
    function MotionStub(props: Record<string, unknown>) {
      const dom: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(props)) {
        if (key !== 'children' && !MOTION_PROPS.has(key)) dom[key] = value
      }
      return createElement(tag, dom, props.children as ReactNode)
    }
  // One stub per tag, cached: a new component type on every access would remount the element on each render.
  const stubs = new Map<string, ReturnType<typeof make>>()
  const stubFor = (tag: string) => {
    let stub = stubs.get(tag)
    if (!stub) {
      stub = make(tag)
      stubs.set(tag, stub)
    }
    return stub
  }
  return {
    AnimatePresence: ({ children }: { children: ReactNode }) => children,
    motion: new Proxy({}, { get: (_target, tag: string) => stubFor(tag) }),
    useReducedMotion: () => false,
  }
})

import { audioManager } from '@core/audio'
import { useProgressStore } from '@core/progress'
import { STORM_SOUNDSCAPE_FULL } from '@/scenes/Opening/opening.audio'
import { ENTRY_FLARE_MS } from '@/scenes/Opening/stormConfig'
import { OpeningScene } from '@/scenes/Opening'
import { SocietyIntroScene } from '@/scenes/SocietyIntro'
import { HALL_SOUNDSCAPE } from '@/scenes/SocietyIntro/intro.audio'
import { MORROW_DIALOGUE } from '@/scenes/SocietyIntro/morrowDialogue'

import { AtlasStub } from './RouteStubs'

const STORM_MUSIC = STORM_SOUNDSCAPE_FULL.music ?? ''
const HALL_MUSIC = HALL_SOUNDSCAPE.music ?? ''
const LINES = MORROW_DIALOGUE.map((line) => line.text)

// ─── Helpers ─────────────────────────────────────────────────────────────────

function CurrentPath() {
  // A <p>, not <output>: <output> has an implicit "status" role, which would clash with the DialogBox.
  return <p data-testid="current-path">{useLocation().pathname}</p>
}

/** The same routes as routes.tsx, in a declarative MemoryRouter (the data router's fetch Request rejects jsdom's AbortSignal). */
function renderApp(startAt: string) {
  const user = userEvent.setup({
    advanceTimers: (ms) => {
      vi.advanceTimersByTime(ms)
    },
  })
  render(
    <MemoryRouter initialEntries={[startAt]}>
      <Routes>
        <Route path="/" element={<OpeningScene />} />
        <Route path="/intro" element={<SocietyIntroScene />} />
        <Route path="/atlas" element={<AtlasStub />} />
      </Routes>
      <CurrentPath />
    </MemoryRouter>,
  )
  return { user, path: () => screen.getByTestId('current-path').textContent }
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

const playingMusic = () => howler.created.filter((h) => h.loop && h.playing && howler.musicPaths.has(h.src))
const playingLoops = () => howler.created.filter((h) => h.loop && h.playing)
const button = (name: string | RegExp) => screen.getByRole('button', { name })
/** The most recent fade on an instance ([from, to, ms]); index access, as the project's TS lib predates Array.at(). */
const lastFade = (howl: { fades: [number, number, number][] }) =>
  howl.fades.length > 0 ? howl.fades[howl.fades.length - 1] : undefined

/** From the entry screen: tap the lantern, wait out the flare, then Skip to "Enter the Society". */
async function playOpeningToReady(user: ReturnType<typeof userEvent.setup>) {
  await user.click(button(/Enter Nevermore|Watch the story again/))
  advance(ENTRY_FLARE_MS)
  advance(2000)
  await user.click(button('Skip'))
}

beforeEach(() => {
  vi.useFakeTimers()
  // Testing Library only recognises Jest's fake timers; this shim lets its async wrapper advance vi's.
  vi.stubGlobal('jest', {
    advanceTimersByTime: (ms: number) => {
      vi.advanceTimersByTime(ms)
    },
  })
  howler.created.length = 0
  howler.log.length = 0
  howler.musicStops.length = 0
  howler.musicPaths.clear()
  howler.musicPaths.add(STORM_MUSIC)
  howler.musicPaths.add(HALL_MUSIC)
  localStorage.clear()
  useProgressStore.getState().resetProgress()
})

afterEach(() => {
  // Unmount, then let every deferred release and fade-out finish, so the
  // shared audio manager starts the next test silent.
  cleanup()
  act(() => {
    vi.runAllTimers()
  })
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('opening flow (integration)', () => {
  it('crossfades the storm into the hall from / to /intro, with music playing at every moment', async () => {
    const { user, path } = renderApp('/')
    await playOpeningToReady(user)

    const storm = playingMusic()
    expect(storm.map((h) => h.src)).toEqual([STORM_MUSIC])

    await user.click(button('Enter the Society'))
    expect(path()).toBe('/intro')

    // The hall music has started, fading in over 1.5 s; the storm music fades out over the same 1.5 s.
    const hall = howler.created.find((h) => h.src === HALL_MUSIC)
    expect(hall?.playing).toBe(true)
    expect(hall?.fades).toContainEqual([0, audioManager.getVolume('music'), 1500])
    expect(lastFade(storm[0])).toEqual([audioManager.getVolume('music'), 0, 1500])

    // Sample every 50 ms through the crossfade and the deferred release: never a moment of no music.
    for (let t = 0; t < 2500; t += 50) {
      advance(50)
      expect(playingMusic().length).toBeGreaterThanOrEqual(1)
    }

    // The storm track was stopped exactly once, after its fade, while the hall track was playing.
    expect(howler.musicStops).toEqual([{ src: STORM_MUSIC, othersPlaying: 1 }])
    expect(howler.log.indexOf(`play ${HALL_MUSIC}`)).toBeLessThan(howler.log.indexOf(`stop ${STORM_MUSIC}`))
    expect(storm[0].unloaded).toBe(true)

    // The storm's deferred release was ignored: the hall soundscape is what remains.
    expect(playingMusic().map((h) => h.src)).toEqual([HALL_MUSIC])
    expect(audioManager.getState().musicPath).toBe(HALL_MUSIC)
    expect(audioManager.getState().ambiencePaths).toEqual([HALL_SOUNDSCAPE.ambience[0], null, null])
  })

  it('releases the hall soundscape to silence when moving from /intro to /atlas', async () => {
    audioManager.unlock()
    const { user, path } = renderApp('/intro')
    expect(playingMusic().map((h) => h.src)).toEqual([HALL_MUSIC])
    const hallLoops = playingLoops()
    expect(hallLoops.map((h) => h.src).sort()).toEqual([HALL_MUSIC, ...HALL_SOUNDSCAPE.ambience].sort())

    await user.click(button('Skip'))
    await user.click(button('Begin Adventure'))
    advance(800)
    expect(path()).toBe('/atlas')
    expect(screen.getByText(/Enchanted Atlas/)).toBeInTheDocument()

    // The release is deferred, then every hall loop fades to 0 over 1.5 s and is stopped and unloaded.
    advance(0)
    for (const loop of hallLoops) {
      const [, to, ms] = lastFade(loop) ?? []
      expect(to).toBe(0)
      expect(ms).toBe(1500)
    }
    advance(1500)
    expect(playingLoops()).toHaveLength(0)
    for (const loop of hallLoops) expect(loop.unloaded).toBe(true)
    expect(audioManager.getState().musicPath).toBeNull()
    expect(audioManager.getState().ambiencePaths).toEqual([null, null, null])
  })

  it('plays all five of Morrow\'s lines when a returning visitor replays from the entry screen', async () => {
    useProgressStore.getState().markOpeningSeen()
    const { user, path } = renderApp('/')

    // Returning visitor: both choices are offered, and the lantern replays the story.
    expect(button('Continue to the Atlas')).toBeInTheDocument()
    await playOpeningToReady(user)
    await user.click(button('Enter the Society'))
    expect(path()).toBe('/intro')

    advance(2000)
    const dialog = screen.getByRole('status')
    expect(dialog).toHaveTextContent(LINES[0])
    for (let i = 1; i < LINES.length; i++) {
      await user.click(button(/^Next/))
      expect(dialog).toHaveTextContent(LINES[i])
    }
    expect(LINES).toHaveLength(5)
    expect(button('Begin Adventure')).toHaveFocus()
  })
})
