import { createElement } from 'react'
import type { ReactNode } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Framer Motion stand-in: plain elements that record what they were asked to animate.
const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => {
  const MOTION_PROPS = new Set(['animate', 'initial', 'transition', 'exit', 'onAnimationComplete', 'variants'])
  const make = (tag: string) =>
    function MotionStub(props: Record<string, unknown>) {
      const dom: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(props)) {
        if (key !== 'children' && !MOTION_PROPS.has(key)) dom[key] = value
      }
      dom['data-animate'] = JSON.stringify(props.animate ?? null)
      return createElement(tag, dom, props.children as ReactNode)
    }
  return {
    motion: { button: make('button'), div: make('div'), p: make('p'), img: make('img') },
    useReducedMotion: () => motionState.reduced,
  }
})

import { ENTRY_FLARE_MS } from '../stormConfig'

import { EntryLantern } from './EntryLantern'

function setup(returning = false) {
  const onEnter = vi.fn()
  const user = userEvent.setup({
    advanceTimers: (ms) => {
      vi.advanceTimersByTime(ms)
    },
  })
  render(<EntryLantern returning={returning} onEnter={onEnter} />)
  return { onEnter, user, button: screen.getByRole('button') }
}

function finishFlare() {
  act(() => {
    vi.advanceTimersByTime(ENTRY_FLARE_MS)
  })
}

function animated(element: HTMLElement) {
  return JSON.parse(element.getAttribute('data-animate') ?? 'null') as Record<string, unknown>
}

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
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('EntryLantern', () => {
  it('is a native 96×96 px button (at least 56 px)', () => {
    const { button } = setup()
    expect(button.tagName).toBe('BUTTON')
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('h-24', 'w-24')
  })

  it('invites first-time visitors to enter', () => {
    setup(false)
    expect(screen.getByRole('button', { name: 'Enter Nevermore' })).toBeInTheDocument()
    expect(screen.getByText('Tap the lantern to enter')).toBeInTheDocument()
  })

  it('offers returning visitors a replay', () => {
    setup(true)
    expect(screen.getByRole('button', { name: 'Watch the story again' })).toBeInTheDocument()
    expect(screen.getByText('Tap the lantern to watch the story again')).toBeInTheDocument()
  })

  it('hides the lantern artwork from screen readers', () => {
    const { button } = setup()
    const image = button.querySelector('img')
    expect(image).toHaveAttribute('alt', '')
    expect(image).toHaveAttribute('aria-hidden', 'true')
  })

  it.each([
    ['click', async (user: ReturnType<typeof userEvent.setup>, button: HTMLElement) => user.click(button)],
    [
      'Enter',
      async (user: ReturnType<typeof userEvent.setup>, button: HTMLElement) => {
        button.focus()
        await user.keyboard('{Enter}')
      },
    ],
    [
      'Space',
      async (user: ReturnType<typeof userEvent.setup>, button: HTMLElement) => {
        button.focus()
        await user.keyboard(' ')
      },
    ],
  ])('calls onEnter once, after the 600 ms flare, on %s', async (_name, activate) => {
    const { onEnter, user, button } = setup()
    await activate(user, button)
    expect(button).toHaveAttribute('data-flaring', 'true')

    act(() => {
      vi.advanceTimersByTime(ENTRY_FLARE_MS - 1)
    })
    expect(onEnter).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onEnter).toHaveBeenCalledOnce()
  })

  it('reports its on-screen box the moment it is activated, once, without changing the flare timing', async () => {
    const onEnter = vi.fn()
    const onActivate = vi.fn()
    const user = userEvent.setup({
      advanceTimers: (ms) => {
        vi.advanceTimersByTime(ms)
      },
    })
    render(<EntryLantern returning={false} onEnter={onEnter} onActivate={onActivate} />)
    const button = screen.getByRole('button')
    await user.click(button)
    expect(onActivate).toHaveBeenCalledOnce()
    expect(onActivate.mock.calls[0][0]).toHaveProperty('width')
    expect(onEnter).not.toHaveBeenCalled()

    await user.click(button)
    expect(onActivate).toHaveBeenCalledOnce()

    act(() => {
      vi.advanceTimersByTime(ENTRY_FLARE_MS)
    })
    expect(onEnter).toHaveBeenCalledOnce()
  })

  it('ignores a second activation during the flare', async () => {
    const { onEnter, user, button } = setup()
    await user.click(button)
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    finishFlare()
    finishFlare()
    expect(onEnter).toHaveBeenCalledOnce()
  })

  it('flares bigger and brighter, then fades', async () => {
    const { user, button } = setup()
    expect(animated(button)).toMatchObject({ opacity: 1, scale: 1 })
    await user.click(button)
    expect(animated(button)).toMatchObject({ scale: 1.15, opacity: [1, 1, 0] })
    expect(button.querySelector('.animate-float')).not.toBeNull()
    expect(button.querySelector('.animate-glow-pulse')).not.toBeNull()
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('fades only, with the same timing', async () => {
      const { onEnter, user, button } = setup()
      await user.click(button)
      expect(animated(button)).toEqual({ opacity: 0 })

      act(() => {
        vi.advanceTimersByTime(ENTRY_FLARE_MS - 1)
      })
      expect(onEnter).not.toHaveBeenCalled()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(onEnter).toHaveBeenCalledOnce()
    })

    it('keeps the lantern still', () => {
      const { button } = setup()
      expect(button.querySelector('.animate-float')).toBeNull()
      expect(button.querySelector('.animate-glow-pulse')).toBeNull()
    })
  })
})
