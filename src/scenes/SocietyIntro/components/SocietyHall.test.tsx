import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => ({
  useReducedMotion: () => motionState.reduced,
}))

import { HALL_SCENE_LABEL } from '../introSequence'

import { SocietyHall } from './SocietyHall'

const all = (container: HTMLElement, selector: string) => [...container.querySelectorAll<HTMLElement>(selector)]

beforeEach(() => {
  motionState.reduced = false
})

describe('SocietyHall', () => {
  it('has one accessible description for the scene', () => {
    render(<SocietyHall />)
    expect(screen.getByRole('img', { name: HALL_SCENE_LABEL })).toBeInTheDocument()
  })

  it('hides every layer and decorative element from screen readers', () => {
    const { container } = render(<SocietyHall />)
    // The three hall layers, plus the floating lanterns layered in front of the walls.
    expect(all(container, '[data-hall-artboard] > img')).toHaveLength(3)
    expect(container.querySelector('[data-floating-lanterns]')).not.toBeNull()
    const images = all(container, 'img')
    for (const image of images) {
      expect(image).toHaveAttribute('alt', '')
      expect(image).toHaveAttribute('aria-hidden', 'true')
    }
    for (const el of all(container, '[data-layer="rain"], [data-light-pool], [data-dust-mote]')) {
      expect(el).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('shows 12 rain streaks clipped to the arched window', () => {
    const { container } = render(<SocietyHall />)
    expect(all(container, '[data-rain-streak]')).toHaveLength(12)
    const rain = container.querySelector<HTMLElement>('[data-layer="rain"]')
    expect(parseFloat(rain?.style.left ?? '')).toBeCloseTo(43.125, 3)
    expect(parseFloat(rain?.style.width ?? '')).toBeCloseTo(13.75, 3)
    expect(parseFloat(rain?.style.top ?? '')).toBeCloseTo(18.889, 2)
    expect(parseFloat(rain?.style.height ?? '')).toBeCloseTo(41.111, 2)
    expect(rain).toHaveClass('overflow-hidden', 'rounded-t-full')
  })

  it('flickers the candles, pulses the light pools and floats exactly 12 dust motes', () => {
    const { container } = render(<SocietyHall />)
    expect(container.querySelector('[data-hall-candles]')).toHaveClass('animate-flicker')
    const pools = all(container, '[data-light-pool]')
    expect(pools.length).toBeGreaterThan(0)
    for (const pool of pools) expect(pool).toHaveClass('animate-glow-pulse')
    const motes = all(container, '[data-dust-mote]')
    expect(motes).toHaveLength(12)
    for (const mote of motes) {
      expect(mote).toHaveClass('animate-dust-float')
      const duration = Number(mote.dataset.duration)
      expect(duration).toBeGreaterThanOrEqual(6)
      expect(duration).toBeLessThanOrEqual(9)
    }
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('shows a still rain haze instead of falling streaks', () => {
      const { container } = render(<SocietyHall />)
      expect(all(container, '[data-rain-streak]')).toHaveLength(0)
      expect(container.querySelector('[data-rain-haze]')).not.toBeNull()
    })

    it('keeps the dust motes, light pools and candles still', () => {
      const { container } = render(<SocietyHall />)
      expect(all(container, '[data-dust-mote]')).toHaveLength(12)
      expect(container.querySelector('.animate-dust-float')).toBeNull()
      expect(container.querySelector('.animate-glow-pulse')).toBeNull()
      expect(container.querySelector('.animate-flicker')).toBeNull()
    })
  })
})
