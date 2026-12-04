import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => ({
  useReducedMotion: () => motionState.reduced,
}))

import { FIREFLIES, fireflySize } from '../magicConfig'

import { Fireflies } from './Fireflies'

const all = (container: HTMLElement, selector: string) => [...container.querySelectorAll<HTMLElement>(selector)]

beforeEach(() => {
  motionState.reduced = false
})

describe('Fireflies', () => {
  it('is decorative and never takes pointer input', () => {
    const { container } = render(<Fireflies layer="back" />)
    const root = container.querySelector('[data-fireflies]')
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root).toHaveClass('pointer-events-none')
  })

  it('places fireflies on the castle grounds and around both trees, plus a few in the foreground', () => {
    const back = render(<Fireflies layer="back" />)
    const front = render(<Fireflies layer="front" />)
    expect(all(back.container, '[data-firefly]')).toHaveLength(FIREFLIES.filter((f) => f.layer === 'back').length)
    expect(all(front.container, '[data-firefly]')).toHaveLength(FIREFLIES.filter((f) => f.layer === 'front').length)
    // Both trees (left x 11–19%, right x 79–87%) and the grounds (lower half) have fireflies.
    expect(FIREFLIES.some((f) => f.x < 20 && f.y > 55 && f.y < 76)).toBe(true)
    expect(FIREFLIES.some((f) => f.x > 79 && f.y > 55 && f.y < 76)).toBe(true)
    expect(FIREFLIES.every((f) => f.y >= 55)).toBe(true)
  })

  it('is sparse: 8–12 fireflies, all in the outer areas clear of the castle, path, lantern and caption (x 30–70%)', () => {
    expect(FIREFLIES.length).toBeGreaterThanOrEqual(8)
    expect(FIREFLIES.length).toBeLessThanOrEqual(12)
    for (const f of FIREFLIES) expect(f.x > 30 && f.x < 70).toBe(false)
  })

  it('stays off the castle itself (x 39–61%, above y 70%)', () => {
    for (const f of FIREFLIES) expect(f.x > 39 && f.x < 61 && f.y < 70).toBe(false)
  })

  it('shows depth: nearer fireflies are larger and brighter', () => {
    const { container } = render(<Fireflies layer="front" />)
    const near = all(container, '[data-firefly]')[0]
    expect(fireflySize(1)).toBeGreaterThan(fireflySize(0.3))
    const depth = Number(near.dataset.depth)
    expect(parseFloat(near.style.opacity)).toBeCloseTo(0.45 + 0.5 * depth)
  })

  it('drifts and pulses each firefly on its own rhythm', () => {
    const { container } = render(<Fireflies layer="back" />)
    const glows = all(container, '[data-firefly-glow]')
    for (const glow of glows) expect(glow).toHaveClass('animate-firefly-pulse')
    expect(container.querySelectorAll('[class*="animate-firefly-drift-"]')).toHaveLength(glows.length)
    // Pulses are not synchronised.
    const pulses = new Set(FIREFLIES.map((f) => f.pulseS))
    expect(pulses.size).toBeGreaterThan(FIREFLIES.length / 2)
  })

  it('draws each firefly as a tiny winged insect inside a soft halo, with sparkles on some', () => {
    const { container } = render(<Fireflies layer="back" />)
    const fireflies = all(container, '[data-firefly]')
    for (const f of fireflies) {
      expect(f.querySelector('[data-firefly-body]')).not.toBeNull()
      expect(f.querySelector('[data-firefly-glow]')).not.toBeNull()
    }
    const sparkly = fireflies.filter((f) => f.querySelector('[data-firefly-sparkle]'))
    expect(sparkly.length).toBeGreaterThan(0)
    expect(sparkly.length).toBeLessThan(fireflies.length)
    // The halo is wider than the insect.
    const first = fireflies[0]
    const halo = parseFloat(first.querySelector<HTMLElement>('[data-firefly-glow]')?.style.width ?? '')
    const body = Number(first.querySelector('[data-firefly-body]')?.getAttribute('width'))
    expect(halo).toBeGreaterThan(body)
  })

  it('lets small clusters form and disperse', () => {
    const { container } = render(<Fireflies layer="back" />)
    const clusters = all(container, '.animate-firefly-cluster')
    expect(clusters.length).toBeGreaterThanOrEqual(4)
    // Cluster members start from different offsets around the same centre.
    const offsets = new Set(clusters.map((c) => `${c.style.getPropertyValue('--ff-cx')},${c.style.getPropertyValue('--ff-cy')}`))
    expect(offsets.size).toBe(clusters.length)
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('keeps every firefly visible but still', () => {
      const { container } = render(<Fireflies layer="back" />)
      expect(all(container, '[data-firefly]')).toHaveLength(FIREFLIES.filter((f) => f.layer === 'back').length)
      expect(container.querySelector('[class*="animate-firefly"]')).toBeNull()
      for (const glow of all(container, '[data-firefly-glow]')) expect(glow).toHaveClass('opacity-70')
    })

    it('rests cluster members apart instead of on top of each other', () => {
      const { container } = render(<Fireflies layer="back" />)
      const members = all(container, '[data-firefly-cluster]')
      expect(members.length).toBeGreaterThan(0)
      const spots = new Set(members.map((m) => m.style.transform))
      expect(spots.size).toBe(members.length)
    })
  })
})
