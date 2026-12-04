import { createElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// ─── Mocks ───────────────────────────────────────────────────────────────────

// Framer Motion stand-in: plain elements, no animation.
const motionState = vi.hoisted(() => ({ reduced: false }))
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
    motion: { div: make('div'), img: make('img') },
    useReducedMotion: () => motionState.reduced,
  }
})

const audio = vi.hoisted(() => ({
  playSfx: vi.fn(),
  setSoundscape: vi.fn(() => 1),
  releaseSoundscape: vi.fn(),
}))
vi.mock('@/hooks/useAudio', () => ({
  useAudio: () => ({ playSfx: audio.playSfx }),
}))
vi.mock('@core/audio/soundscape', () => ({
  setSoundscape: audio.setSoundscape,
  releaseSoundscape: audio.releaseSoundscape,
}))

const progress = vi.hoisted(() => ({ hasSeenOpening: false, markOpeningSeen: vi.fn() }))
vi.mock('@/hooks/useProgress', () => ({
  useProgress: () => ({ hasSeenOpening: progress.hasSeenOpening, markOpeningSeen: progress.markOpeningSeen }),
}))

import { HALL_SOUNDSCAPE } from './intro.audio'
import { MORROW_DIALOGUE } from './morrowDialogue'
import { SocietyIntroScene } from './SocietyIntroScene'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const LINES = MORROW_DIALOGUE.map((l) => l.text)

function CurrentPath() {
  return <p data-testid="current-path">{useLocation().pathname}</p>
}

// A declarative MemoryRouter: the data router's navigation builds a fetch
// Request, which rejects jsdom's AbortSignal under Node's undici.
function renderScene() {
  const user = userEvent.setup({
    advanceTimers: (ms) => {
      vi.advanceTimersByTime(ms)
    },
  })
  const result = render(
    <MemoryRouter initialEntries={['/intro']}>
      <Routes>
        <Route path="/intro" element={<SocietyIntroScene />} />
        <Route path="/atlas" element={<p>The Atlas</p>} />
      </Routes>
      <CurrentPath />
    </MemoryRouter>,
  )
  return { ...result, user, path: () => screen.getByTestId('current-path').textContent }
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

const dialog = () => screen.getByRole('status')
const nextButton = () => screen.queryByRole('button', { name: /^Next/ })
const beginButton = () => screen.queryByRole('button', { name: 'Begin Adventure' })
const skip = () => screen.queryByRole('button', { name: 'Skip' })
const chimes = () => audio.playSfx.mock.calls.filter(([event]) => event === 'character.morrow-speak').length
const morrow = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-morrow]')

beforeEach(() => {
  vi.useFakeTimers()
  // Testing Library only recognises Jest's fake timers; without this shim its
  // async wrapper waits on a real setTimeout that never fires under vi fake timers.
  vi.stubGlobal('jest', {
    advanceTimersByTime: (ms: number) => {
      vi.advanceTimersByTime(ms)
    },
  })
  motionState.reduced = false
  audio.playSfx.mockReset()
  audio.setSoundscape.mockClear()
  audio.releaseSoundscape.mockClear()
  progress.hasSeenOpening = false
  progress.markOpeningSeen.mockReset()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('SocietyIntroScene', () => {
  it('claims the hall soundscape on mount', () => {
    renderScene()
    expect(audio.setSoundscape).toHaveBeenCalledWith(HALL_SOUNDSCAPE)
  })

  it('shows the candlelit hall with one accessible description', () => {
    renderScene()
    expect(screen.getByRole('img', { name: /candlelit hall/ })).toBeInTheDocument()
  })

  it('brings Morrow in at 800 ms, with a chime', () => {
    const { container } = renderScene()
    advance(799)
    expect(morrow(container)).toBeNull()
    expect(chimes()).toBe(0)
    advance(1)
    expect(morrow(container)).not.toBeNull()
    expect(chimes()).toBe(1)
  })

  it('shows the first line in the DialogBox live region at 2 000 ms', () => {
    renderScene()
    expect(dialog()).toHaveAttribute('aria-live', 'polite')
    advance(1999)
    expect(dialog()).not.toHaveTextContent(LINES[0])
    expect(nextButton()).toBeNull()
    advance(1)
    expect(dialog()).toHaveTextContent(LINES[0])
    expect(screen.getByText('Morrow')).toBeInTheDocument()
    expect(nextButton()).toBeInTheDocument()
  })

  it('never advances on its own, even after 60 s', () => {
    renderScene()
    advance(2000)
    advance(60_000)
    expect(dialog()).toHaveTextContent(LINES[0])
    expect(nextButton()).toBeInTheDocument()
  })

  it('"Next" shows each following line with one Morrow chime and a speaking bob', async () => {
    const { user, container } = renderScene()
    advance(2000)
    for (let i = 1; i < LINES.length; i++) {
      const before = chimes()
      await user.click(nextButton() as HTMLElement)
      expect(dialog()).toHaveTextContent(LINES[i])
      expect(chimes() - before).toBe(1)
      expect(morrow(container)).toHaveAttribute('data-mood', 'speaking')
      advance(300)
      expect(morrow(container)).toHaveAttribute('data-mood', 'idle')
    }
  })

  it('restarts the 250 ms text fade on every new line, without remounting the live region', async () => {
    const { user, container } = renderScene()
    const text = () => container.querySelector('[data-dialogue-text]')
    const liveRegion = dialog()
    expect(text()).toHaveClass('opacity-0')

    advance(2000)
    expect(text()).toHaveClass('animate-line-fade-a')
    await user.click(nextButton() as HTMLElement)
    expect(text()).toHaveClass('animate-line-fade-b')
    await user.click(nextButton() as HTMLElement)
    expect(text()).toHaveClass('animate-line-fade-a')
    expect(dialog()).toBe(liveRegion)
  })

  it('turns "Next" into a focused "Begin Adventure" on the fifth line', async () => {
    const { user } = renderScene()
    advance(2000)
    for (let i = 1; i < LINES.length; i++) await user.click(nextButton() as HTMLElement)
    expect(dialog()).toHaveTextContent("Shall we go exploring? Stay curious. That's our explorer's motto!")
    expect(nextButton()).toBeNull()
    expect(beginButton()).toHaveFocus()
    expect(skip()).toBeNull()
  })

  it('Skip jumps straight to the fifth line with "Begin Adventure" focused', async () => {
    const { user, container } = renderScene()
    expect(skip()).toBeInTheDocument()
    await user.click(skip() as HTMLElement)
    expect(dialog()).toHaveTextContent(LINES[4])
    expect(beginButton()).toHaveFocus()
    expect(morrow(container)).not.toBeNull()
    expect(chimes()).toBe(1)
    expect(audio.setSoundscape).toHaveBeenCalledWith(HALL_SOUNDSCAPE)
  })

  it('"Begin Adventure" plays the flourish, saves progress, fades and opens the Atlas after 800 ms', async () => {
    const { user, path, container } = renderScene()
    await user.click(skip() as HTMLElement)
    await user.click(beginButton() as HTMLElement)

    expect(audio.playSfx).toHaveBeenCalledWith('ui.begin-adventure')
    expect(progress.markOpeningSeen).toHaveBeenCalledOnce()
    expect(morrow(container)).toHaveAttribute('data-mood', 'happy')
    expect(container.querySelector('[data-leave-fade]')).not.toBeNull()

    advance(799)
    expect(path()).toBe('/intro')
    advance(1)
    expect(path()).toBe('/atlas')
    expect(screen.getByText('The Atlas')).toBeInTheDocument()
  })

  it('ignores a second "Begin Adventure" while leaving', async () => {
    const { user } = renderScene()
    await user.click(skip() as HTMLElement)
    const begin = beginButton() as HTMLElement
    await user.click(begin)
    await user.click(begin)
    expect(progress.markOpeningSeen).toHaveBeenCalledOnce()
    expect(audio.playSfx.mock.calls.filter(([event]) => event === 'ui.begin-adventure')).toHaveLength(1)
  })

  it('works with the keyboard alone', async () => {
    const { user, path } = renderScene()
    advance(2000)
    await user.tab()
    expect(skip()).toHaveFocus()
    await user.tab()
    expect(nextButton()).toHaveFocus()
    for (let i = 1; i < LINES.length; i++) await user.keyboard('{Enter}')
    expect(beginButton()).toHaveFocus()
    await user.keyboard('{Enter}')
    advance(800)
    expect(path()).toBe('/atlas')
  })

  it('switches between landscape and portrait arrangements (§7.2)', () => {
    const { container } = renderScene()
    const layout = container.querySelector('[data-intro-layout]')
    expect(layout).toHaveClass('landscape:flex-row', 'portrait:flex-col')
    expect(container.querySelector('[data-morrow-area]')).toHaveClass('portrait:w-full')
    expect(container.querySelector('[data-dialogue-area]')).toHaveClass('max-w-[560px]')
  })

  it('keeps Morrow and the dialogue together as one centred group in landscape, 60 px apart', () => {
    const { container } = renderScene()
    const layout = container.querySelector('[data-intro-layout]')
    expect(layout).toHaveClass('landscape:justify-center', 'landscape:gap-[60px]')
    // The canvas's transparent side space is cancelled, so the gap is measured from the visible character.
    expect(container.querySelector('[data-morrow-area]')).toHaveClass('landscape:mx-[calc(var(--morrow-size)_*_-0.17)]')
    expect(layout).not.toHaveClass('landscape:justify-between')
    // Morrow first (left), then the dialogue (right).
    const children = [...(layout?.children ?? [])]
    expect(children[0]).toHaveAttribute('data-morrow-area')
    expect(children[1]).toHaveAttribute('data-dialogue-area')
    // The dialogue box is lowered to sit level with Morrow's face.
    expect(container.querySelector('[data-dialogue-area]')).toHaveClass(
      'landscape:mt-[max(0px,calc(var(--morrow-size)_*_0.46_-_52px))]',
    )
  })

  it('sizes Morrow from one landscape size (140–300 px by viewport height) and 22vh in portrait', () => {
    const { container } = renderScene()
    expect(container.querySelector('[data-intro-layout]')).toHaveClass(
      'landscape:[--morrow-size:clamp(140px,37vh,300px)]',
    )
    // The area keeps its size before Morrow arrives, so the group never shifts.
    expect(container.querySelector('[data-morrow-area]')).toHaveClass(
      'landscape:h-[var(--morrow-size)]',
      'landscape:w-[var(--morrow-size)]',
      'portrait:h-[22vh]',
    )
    advance(800)
    expect(morrow(container)).toHaveClass(
      'landscape:!h-[var(--morrow-size)]',
      'landscape:!w-[var(--morrow-size)]',
      'portrait:!h-[22vh]',
      'portrait:!w-[22vh]',
    )
  })

  it('makes "Next" and "Begin Adventure" at least 56 px tall', async () => {
    const { user } = renderScene()
    advance(2000)
    expect(nextButton()).toHaveClass('min-h-touch-comfortable')
    await user.click(skip() as HTMLElement)
    expect(beginButton()).toHaveClass('min-h-touch-comfortable')
  })

  it('is the scene the app renders at /intro', async () => {
    const { router } = await import('@core/routing/routes')
    const intro = router.routes.find((route) => route.path === '/intro')
    expect((intro?.element as ReactElement | undefined)?.type).toBe(SocietyIntroScene)
    router.dispose()
  })

  it('keeps the Atlas and Realm stubs, without the old intro stub', async () => {
    const stubs: Record<string, unknown> = await import('@core/routing/RouteStubs')
    expect(stubs).toHaveProperty('AtlasStub')
    expect(stubs).toHaveProperty('RealmStub')
    expect(stubs).not.toHaveProperty('IntroStub')
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('tells the same story in the same order', async () => {
      const { user, container } = renderScene()
      advance(800)
      expect(morrow(container)).not.toBeNull()
      advance(1200)
      expect(dialog()).toHaveTextContent(LINES[0])
      for (let i = 1; i < LINES.length; i++) await user.click(nextButton() as HTMLElement)
      expect(beginButton()).toHaveFocus()
    })
  })
})
