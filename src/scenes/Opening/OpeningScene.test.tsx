import { createElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// ─── Mocks ───────────────────────────────────────────────────────────────────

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
  return {
    AnimatePresence: ({ children }: { children: ReactNode }) => children,
    motion: { button: make('button'), div: make('div'), img: make('img'), p: make('p') },
    useReducedMotion: () => false,
  }
})

// Audio: records the order of unlock and soundscape claims. Nothing actually plays.
const audio = vi.hoisted(() => ({
  calls: [] as string[],
  unlock: vi.fn(),
  playSfx: vi.fn(),
  setSoundscape: vi.fn(),
  releaseSoundscape: vi.fn(),
  muted: false,
}))
vi.mock('@/hooks/useAudio', () => ({
  useAudio: () => ({
    unlock: audio.unlock,
    playSfx: audio.playSfx,
    isUnlocked: () => false,
    globalMuted: audio.muted,
  }),
}))
vi.mock('@core/audio/soundscape', () => ({
  setSoundscape: audio.setSoundscape,
  releaseSoundscape: audio.releaseSoundscape,
}))

const thunder = vi.hoisted(() => ({ active: [] as boolean[] }))
vi.mock('./useThunder', () => ({
  useThunder: (active: boolean) => {
    thunder.active.push(active)
    return { strikeKey: 0, stormTint: false }
  },
}))

const progress = vi.hoisted(() => ({ hasSeenOpening: false }))
vi.mock('@/hooks/useProgress', () => ({
  useProgress: () => ({ hasSeenOpening: progress.hasSeenOpening, markOpeningSeen: vi.fn() }),
}))

import { STORM_SOUNDSCAPE_FULL, STORM_SOUNDSCAPE_START } from './opening.audio'
import { OpeningScene } from './OpeningScene'
import { ENTRY_FLARE_MS } from './stormConfig'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function CurrentPath() {
  return <output data-testid="current-path">{useLocation().pathname}</output>
}

// A declarative MemoryRouter: the data router's navigation builds a fetch
// Request, which rejects jsdom's AbortSignal under Node's undici.
function renderScene() {
  const user = userEvent.setup({
    advanceTimers: (ms) => {
      vi.advanceTimersByTime(ms)
    },
  })
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<OpeningScene />} />
        <Route path="/intro" element={<p>Society Hall</p>} />
        <Route path="/atlas" element={<p>The Atlas</p>} />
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

/** Tap the lantern and wait out its flare: the sequence starts (t = 0). */
async function enter(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /Enter Nevermore|Watch the story again/ }))
  advance(ENTRY_FLARE_MS)
}

const enterSociety = () => screen.queryByRole('button', { name: 'Enter the Society' })
const skip = () => screen.queryByRole('button', { name: 'Skip' })
const announcer = () => screen.getByTestId('opening-announcer')

beforeEach(() => {
  vi.useFakeTimers()
  // Testing Library only recognises Jest's fake timers; without this shim its
  // async wrapper waits on a real setTimeout that never fires under vi fake timers.
  vi.stubGlobal('jest', {
    advanceTimersByTime: (ms: number) => {
      vi.advanceTimersByTime(ms)
    },
  })
  audio.calls.length = 0
  audio.muted = false
  audio.unlock.mockReset().mockImplementation(() => audio.calls.push('unlock'))
  audio.playSfx.mockReset()
  audio.setSoundscape.mockReset().mockImplementation((scape: { id: string }) => {
    audio.calls.push(`claim:${scape.id}`)
    return audio.calls.length
  })
  audio.releaseSoundscape.mockReset()
  thunder.active.length = 0
  progress.hasSeenOpening = false
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('OpeningScene', () => {
  it('makes the lantern the first focusable element', async () => {
    const { user } = renderScene()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Enter Nevermore' }))
  })

  it('shows the storm artwork with one accessible description', () => {
    renderScene()
    expect(screen.getByRole('img', { name: /friendly castle on a hill/ })).toBeInTheDocument()
  })

  it('stays silent and still until the lantern is tapped', () => {
    renderScene()
    advance(20_000)
    expect(audio.setSoundscape).not.toHaveBeenCalled()
    expect(thunder.active.every((active) => !active)).toBe(true)
    expect(skip()).toBeNull()
  })

  it('unlocks audio, then claims the storm soundscape', async () => {
    const { user } = renderScene()
    await enter(user)
    expect(audio.calls.slice(0, 2)).toEqual(['unlock', `claim:${STORM_SOUNDSCAPE_START.id}`])
    expect(audio.setSoundscape).toHaveBeenCalledWith(STORM_SOUNDSCAPE_START)
  })

  it('starts the thunder from the storm beat', async () => {
    const { user } = renderScene()
    await enter(user)
    expect(thunder.active[thunder.active.length - 1]).toBe(true)
  })

  it('shows wisps and fireflies around the castle and in the foreground, before and after the tap', async () => {
    const { user } = renderScene()
    const magic = () => ({
      backWisps: document.querySelector('[data-layer="magicBack"] [data-magic-wisps="back"]'),
      backFireflies: document.querySelector('[data-layer="magicBack"] [data-fireflies="back"]'),
      frontWisps: document.querySelector('[data-layer="magicFront"] [data-magic-wisps="front"]'),
      frontFireflies: document.querySelector('[data-layer="magicFront"] [data-fireflies="front"]'),
    })
    for (const el of Object.values(magic())) expect(el).not.toBeNull()
    await enter(user)
    for (const el of Object.values(magic())) expect(el).not.toBeNull()
  })

  it('gathers fireflies and swirls wisps around the lantern on the tap, without changing the timings', async () => {
    const { user } = renderScene()
    expect(document.querySelector('[data-lantern-gathering]')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Enter Nevermore' }))
    // Starts at once, during the flare, and sits behind the lantern.
    const gathering = document.querySelector('[data-lantern-gathering]')
    expect(gathering).not.toBeNull()
    expect(gathering).toHaveClass('z-[5]', 'pointer-events-none')
    expect(gathering?.querySelectorAll('[data-gather-firefly]').length).toBeGreaterThan(0)
    expect(gathering?.querySelectorAll('[data-gather-wisp]').length).toBeGreaterThan(0)

    // The sequence starts exactly when it did before: 600 ms after the tap.
    expect(audio.setSoundscape).not.toHaveBeenCalled()
    advance(ENTRY_FLARE_MS)
    expect(audio.setSoundscape).toHaveBeenCalledWith(STORM_SOUNDSCAPE_START)

    // Skip still appears 2 s after the start, and the gathering has gone by 2.6 s after the tap.
    advance(1999)
    expect(skip()).toBeNull()
    advance(1)
    expect(skip()).toBeInTheDocument()
    expect(document.querySelector('[data-lantern-gathering]')).toBeNull()
  })

  it('plays no extra sounds for the wisps, fireflies or gathering', async () => {
    const { user } = renderScene()
    await user.click(screen.getByRole('button', { name: 'Enter Nevermore' }))
    advance(3000)
    // Only the opening's own sounds: none of these play before the door beat at 6.5 s.
    expect(audio.playSfx).not.toHaveBeenCalled()
  })

  it('removes the lantern once the story starts', async () => {
    const { user } = renderScene()
    await enter(user)
    expect(screen.queryByRole('button', { name: 'Enter Nevermore' })).toBeNull()
  })

  it('adds wind at the approach beat', async () => {
    const { user } = renderScene()
    await enter(user)
    advance(2499)
    expect(audio.setSoundscape).not.toHaveBeenCalledWith(STORM_SOUNDSCAPE_FULL)
    advance(1)
    expect(audio.setSoundscape).toHaveBeenLastCalledWith(STORM_SOUNDSCAPE_FULL)
  })

  it('shows Skip at 2 s and not before', async () => {
    const { user } = renderScene()
    await enter(user)
    advance(1999)
    expect(skip()).toBeNull()
    advance(1)
    expect(skip()).toBeInTheDocument()
  })

  it('Skip jumps to the title and "Enter the Society", with focus, and keeps the storm playing', async () => {
    const { user } = renderScene()
    await enter(user)
    advance(2000)
    await user.click(skip() as HTMLElement)

    expect(screen.getByRole('heading', { level: 1, name: 'NEVERMORE' })).toBeInTheDocument()
    expect(enterSociety()).toHaveFocus()
    expect(skip()).toBeNull()
    expect(audio.setSoundscape).toHaveBeenLastCalledWith(STORM_SOUNDSCAPE_FULL)
    expect(audio.releaseSoundscape).toHaveBeenCalledTimes(1) // only the START claim, replaced by FULL

    // The skipped beats' sounds never play.
    advance(15_000)
    expect(audio.playSfx).not.toHaveBeenCalledWith('opening.door-open')
    expect(audio.playSfx).not.toHaveBeenCalledWith('opening.title-reveal')
  })

  it('plays the door sound at 6.5 s, the reveal chime at 8.5 s and focuses "Enter the Society" at 10.5 s', async () => {
    const { user } = renderScene()
    await enter(user)

    advance(6499)
    expect(audio.playSfx).not.toHaveBeenCalledWith('opening.door-open')
    advance(1)
    expect(audio.playSfx).toHaveBeenCalledWith('opening.door-open')
    expect(audio.playSfx).toHaveBeenCalledTimes(1)

    advance(1999)
    expect(audio.playSfx).not.toHaveBeenCalledWith('opening.title-reveal')
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
    advance(1)
    expect(audio.playSfx).toHaveBeenCalledWith('opening.title-reveal')
    expect(screen.getByRole('heading', { level: 1, name: 'NEVERMORE' })).toBeInTheDocument()

    advance(1999)
    expect(enterSociety()).toBeNull()
    advance(1)
    expect(enterSociety()).toHaveFocus()
    expect(audio.playSfx).toHaveBeenCalledTimes(2)
  })

  it('"Enter the Society" goes to /intro', async () => {
    const { user, path } = renderScene()
    await enter(user)
    advance(10_500)
    await user.click(enterSociety() as HTMLElement)
    expect(path()).toBe('/intro')
    expect(screen.getByText('Society Hall')).toBeInTheDocument()
  })

  it('announces the door beat and the title', async () => {
    const { user } = renderScene()
    expect(announcer()).toHaveAttribute('aria-live', 'polite')
    expect(announcer()).toHaveTextContent('')

    await enter(user)
    advance(6500)
    expect(announcer()).toHaveTextContent('The castle doors are opening.')
    advance(2000)
    expect(announcer()).toHaveTextContent("NEVERMORE. The Curious Children's Society.")
  })

  it('completes the whole sequence with audio muted and still locked', async () => {
    audio.muted = true
    audio.unlock.mockReset() // unlock does nothing: the browser kept audio blocked
    const { user } = renderScene()
    await enter(user)
    advance(10_500)
    expect(screen.getByRole('heading', { level: 1, name: 'NEVERMORE' })).toBeInTheDocument()
    expect(enterSociety()).toHaveFocus()
  })

  it('is the scene the app renders at /', async () => {
    const { router } = await import('@core/routing/routes')
    const root = router.routes.find((route) => route.path === '/')
    expect((root?.element as ReactElement | undefined)?.type).toBe(OpeningScene)
    router.dispose()
  })

  describe('first-time visitors', () => {
    it('see no "Continue to the Atlas"', () => {
      renderScene()
      expect(screen.queryByRole('button', { name: 'Continue to the Atlas' })).toBeNull()
      expect(screen.getByText('Tap the lantern to enter')).toBeInTheDocument()
    })
  })

  describe('returning visitors', () => {
    beforeEach(() => {
      progress.hasSeenOpening = true
    })

    it('see the replay label on the lantern, which stays first in focus order', async () => {
      const { user } = renderScene()
      expect(screen.getByText('Tap the lantern to watch the story again')).toBeInTheDocument()
      await user.tab()
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Watch the story again' }))
    })

    it('can continue straight to the Atlas', async () => {
      const { user, path } = renderScene()
      await user.click(screen.getByRole('button', { name: 'Continue to the Atlas' }))
      expect(path()).toBe('/atlas')
      expect(screen.getByText('The Atlas')).toBeInTheDocument()
      expect(audio.setSoundscape).not.toHaveBeenCalled()
    })

    it('can replay the full story through the lantern', async () => {
      const { user } = renderScene()
      await enter(user)
      expect(screen.queryByRole('button', { name: 'Continue to the Atlas' })).toBeNull()
      advance(10_500)
      expect(enterSociety()).toHaveFocus()
    })
  })
})
