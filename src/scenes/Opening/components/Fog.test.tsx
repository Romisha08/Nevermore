import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => ({ useReducedMotion: () => motionState.reduced }))

import { Fog } from './Fog'

const bands = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-fog-band]')]

beforeEach(() => {
  motionState.reduced = false
})

describe('Fog', () => {
  it('renders exactly 3 bands', () => {
    const { container } = render(<Fog />)
    expect(bands(container)).toHaveLength(3)
  })

  it('gives each band a different speed and opacity', () => {
    const { container } = render(<Fog />)
    const durations = bands(container).map((b) => b.dataset.duration)
    const opacities = bands(container).map((b) => b.style.opacity)
    expect(new Set(durations).size).toBe(3)
    expect(new Set(opacities).size).toBe(3)
    for (const band of bands(container)) {
      expect(band.querySelector('img')).toHaveClass('animate-fog-drift')
    }
  })

  it('is hidden from screen readers', () => {
    const { container } = render(<Fog />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('keeps the bands still with reduced motion', () => {
    motionState.reduced = true
    const { container } = render(<Fog />)
    expect(bands(container)).toHaveLength(3)
    expect(container.querySelector('.animate-fog-drift')).toBeNull()
  })
})
