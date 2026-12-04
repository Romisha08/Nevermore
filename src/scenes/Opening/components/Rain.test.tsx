import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => ({ useReducedMotion: () => motionState.reduced }))

import { RAIN_DEFAULT_STREAKS, RAIN_MAX_STREAKS } from '../stormConfig'

import { Rain } from './Rain'

const streaks = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-rain-streak]')]

beforeEach(() => {
  motionState.reduced = false
})

describe('Rain', () => {
  it('renders 48 streaks by default', () => {
    const { container } = render(<Rain />)
    expect(RAIN_DEFAULT_STREAKS).toBe(48)
    expect(streaks(container)).toHaveLength(48)
  })

  it('renders exactly the requested count', () => {
    const { container } = render(<Rain count={12} />)
    expect(streaks(container)).toHaveLength(12)
  })

  it('caps the count at 60', () => {
    const { container } = render(<Rain count={500} />)
    expect(RAIN_MAX_STREAKS).toBe(60)
    expect(streaks(container)).toHaveLength(60)
  })

  it('uses the same layout on every render', () => {
    const first = render(<Rain />)
    const signature = (s: HTMLElement) => `${s.getAttribute('style') ?? ''}|${s.dataset.duration ?? ''}`
    const layoutA = streaks(first.container).map(signature)
    first.unmount()

    const second = render(<Rain />)
    const layoutB = streaks(second.container).map(signature)
    expect(layoutB).toEqual(layoutA)
  })

  it('keeps streak lengths, speeds and opacities in the designed ranges', () => {
    const { container } = render(<Rain count={60} />)
    for (const streak of streaks(container)) {
      const length = parseFloat(streak.style.height)
      const opacity = parseFloat(streak.style.opacity)
      const duration = Number(streak.dataset.duration)
      expect(length).toBeGreaterThanOrEqual(40)
      expect(length).toBeLessThanOrEqual(80)
      expect(opacity).toBeGreaterThanOrEqual(0.25)
      expect(opacity).toBeLessThanOrEqual(0.45)
      expect(duration).toBeGreaterThanOrEqual(0.9)
      expect(duration).toBeLessThanOrEqual(1.6)
    }
  })

  it('can be clipped to an area, such as a window', () => {
    const { container } = render(<Rain count={12} clip={{ left: '40%', top: '10%', width: '20%', height: '45%' }} />)
    const root = container.querySelector<HTMLElement>('[data-layer="rain"]')
    expect(root?.style.left).toBe('40%')
    expect(root?.style.width).toBe('20%')
  })

  it('is hidden from screen readers', () => {
    const { container } = render(<Rain />)
    expect(container.querySelector('[data-layer="rain"]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('renders a static haze instead of streaks with reduced motion', () => {
    motionState.reduced = true
    const { container } = render(<Rain />)
    expect(streaks(container)).toHaveLength(0)
    expect(container.querySelectorAll('[data-rain-haze]')).toHaveLength(1)
  })
})
