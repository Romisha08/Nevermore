import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => ({
  useReducedMotion: () => motionState.reduced,
}))

import { FLOATING_LANTERNS, LANTERN_MOTES_PER_LANTERN } from '../hallConfig'

import { FloatingLanterns } from './FloatingLanterns'

const all = (container: HTMLElement, selector: string) => [...container.querySelectorAll<HTMLElement>(selector)]
const layer = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-floating-lanterns]')

function movePointer(clientX: number, clientY: number, pointerType = 'mouse') {
  const event = new Event('pointermove') as PointerEvent
  Object.assign(event, { clientX, clientY, pointerType })
  act(() => {
    window.dispatchEvent(event)
  })
}

beforeEach(() => {
  motionState.reduced = false
})

describe('FloatingLanterns', () => {
  it('floats lanterns on both sides of the conversation group', () => {
    const { container } = render(<FloatingLanterns />)
    expect(all(container, '[data-floating-lantern]')).toHaveLength(FLOATING_LANTERNS.length)
    const xs = FLOATING_LANTERNS.map((l) => l.x)
    // The conversation group sits in the middle (about 20–80% on desktop); the lanterns stay outside it.
    expect(xs.filter((x) => x < 20).length).toBeGreaterThanOrEqual(2)
    expect(xs.filter((x) => x > 80).length).toBeGreaterThanOrEqual(2)
    expect(xs.every((x) => x < 20 || x > 80)).toBe(true)
  })

  it('is decorative, hidden from screen readers, and never takes pointer input', () => {
    const { container } = render(<FloatingLanterns />)
    expect(layer(container)).toHaveAttribute('aria-hidden', 'true')
    expect(layer(container)).toHaveClass('pointer-events-none', 'isolate')
    for (const image of all(container, 'img')) expect(image).toHaveAttribute('alt', '')
  })

  it('places lanterns at different depths, nearer ones larger', () => {
    const depths = new Set(FLOATING_LANTERNS.map((l) => l.depth))
    expect(depths.size).toBeGreaterThanOrEqual(3)
    const near = FLOATING_LANTERNS.filter((l) => l.depth === 1)
    const far = FLOATING_LANTERNS.filter((l) => l.depth < 0.5)
    expect(Math.min(...near.map((l) => l.size))).toBeGreaterThan(Math.max(...far.map((l) => l.size)))
  })

  it('moves each lantern on its own slow rhythm, with halos and drifting motes', () => {
    const { container } = render(<FloatingLanterns />)
    const floats = all(container, '.animate-lantern-float')
    expect(floats).toHaveLength(FLOATING_LANTERNS.length)
    const durations = floats.map((el) => parseFloat(el.style.animationDuration))
    expect(new Set(durations).size).toBe(FLOATING_LANTERNS.length)
    for (const d of durations) expect(d).toBeGreaterThanOrEqual(6)
    expect(all(container, '[data-lantern-halo]').length).toBe(FLOATING_LANTERNS.length * 2)
    expect(all(container, '[data-lantern-mote].animate-dust-float')).toHaveLength(
      FLOATING_LANTERNS.length * LANTERN_MOTES_PER_LANTERN,
    )
  })

  it('shifts with the mouse for gentle parallax, but not for touch', () => {
    const { container } = render(<FloatingLanterns />)
    movePointer(window.innerWidth, 0)
    expect(layer(container)?.style.getPropertyValue('--mx')).toBe('1.000')
    expect(layer(container)?.style.getPropertyValue('--my')).toBe('-1.000')

    movePointer(0, window.innerHeight, 'touch')
    expect(layer(container)?.style.getPropertyValue('--mx')).toBe('1.000')
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('keeps every lantern, halo and mote still', () => {
      const { container } = render(<FloatingLanterns />)
      expect(all(container, '[data-floating-lantern]')).toHaveLength(FLOATING_LANTERNS.length)
      expect(container.querySelector('.animate-lantern-float')).toBeNull()
      expect(container.querySelector('.animate-glow-pulse')).toBeNull()
      expect(container.querySelector('.animate-dust-float')).toBeNull()
    })

    it('does not follow the pointer', () => {
      const { container } = render(<FloatingLanterns />)
      movePointer(window.innerWidth, 0)
      expect(layer(container)?.style.getPropertyValue('--mx')).toBe('')
    })
  })
})
