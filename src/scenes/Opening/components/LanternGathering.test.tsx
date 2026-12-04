import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => ({
  useReducedMotion: () => motionState.reduced,
}))

import { GATHER_FIREFLIES, GATHER_MS, GATHER_WISPS } from '../magicConfig'

import { LanternGathering } from './LanternGathering'

const all = (container: HTMLElement, selector: string) => [...container.querySelectorAll<HTMLElement>(selector)]

beforeEach(() => {
  vi.useFakeTimers()
  motionState.reduced = false
})

afterEach(() => {
  vi.useRealTimers()
})

describe('LanternGathering', () => {
  it('centres on the lantern, behind it, and never takes pointer input', () => {
    const { container } = render(<LanternGathering x={683} y={640} onDone={vi.fn()} />)
    const root = container.querySelector<HTMLElement>('[data-lantern-gathering]')
    expect(root?.style.left).toBe('683px')
    expect(root?.style.top).toBe('640px')
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root).toHaveClass('pointer-events-none', 'z-[5]')
  })

  it('gathers fireflies from further out to close around the lantern', () => {
    const { container } = render(<LanternGathering x={0} y={0} onDone={vi.fn()} />)
    const dots = all(container, '[data-gather-firefly]')
    expect(dots).toHaveLength(GATHER_FIREFLIES)
    for (const dot of dots) {
      expect(dot).toHaveClass('animate-firefly-gather')
      const from = Math.hypot(parseFloat(dot.style.getPropertyValue('--gx-from')), parseFloat(dot.style.getPropertyValue('--gy-from')))
      const to = Math.hypot(parseFloat(dot.style.getPropertyValue('--gx-to')), parseFloat(dot.style.getPropertyValue('--gy-to')))
      expect(from).toBeGreaterThan(to)
      expect(to).toBeGreaterThanOrEqual(46)
    }
  })

  it('swirls a few wisps around the lantern', () => {
    const { container } = render(<LanternGathering x={0} y={0} onDone={vi.fn()} />)
    const wisps = all(container, '[data-gather-wisp]')
    expect(wisps).toHaveLength(GATHER_WISPS)
    for (const wisp of wisps) expect(wisp).toHaveClass('animate-wisp-swirl')
  })

  it('finishes after its own short duration, with no other timers', () => {
    const onDone = vi.fn()
    render(<LanternGathering x={0} y={0} onDone={onDone} />)
    expect(vi.getTimerCount()).toBe(1)
    act(() => {
      vi.advanceTimersByTime(GATHER_MS - 1)
    })
    expect(onDone).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onDone).toHaveBeenCalledOnce()
  })

  it('clears its timer if the scene unmounts first', () => {
    const { unmount } = render(<LanternGathering x={0} y={0} onDone={vi.fn()} />)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('shows the fireflies and wisps around the lantern, still', () => {
      const { container } = render(<LanternGathering x={0} y={0} onDone={vi.fn()} />)
      expect(all(container, '[data-gather-firefly]')).toHaveLength(GATHER_FIREFLIES)
      expect(all(container, '[data-gather-wisp]')).toHaveLength(GATHER_WISPS)
      expect(container.querySelector('.animate-firefly-gather')).toBeNull()
      expect(container.querySelector('.animate-wisp-swirl')).toBeNull()
    })
  })
})
