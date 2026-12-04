import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { CharacterPose } from '@core/realm/types'

import { FirefliesGather, GATHER_MS, GATHER_STILL_MS } from '../components/FirefliesGather'
import { WildsFinale } from '../components/WildsFinale'
import { Salem } from './Salem'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

// Salem sits at SALEM_AT (940, 720); a target straight to his right.
const salem = (pose: CharacterPose, still = false) => render(<Salem pose={pose} look={{ x: 1100, y: 720 }} still={still} detail="full" />).container

describe('Salem (design §7.1)', () => {
  it.each(['idle', 'think', 'point', 'happy', 'celebrate'] as CharacterPose[])('%s pose changes his parts', (pose) => {
    const c = salem(pose)
    expect(c.querySelector('[data-character="salem"]')).toHaveAttribute('data-pose', pose)
    expect(c.querySelector('[data-part="tail"]')).not.toBeNull()
  })

  it('raises a paw to point, and looks toward his target', () => {
    const point = salem('point').querySelector('[data-part="paw"]')?.getAttribute('d')
    cleanup()
    const idle = salem('idle')
    expect(idle.querySelector('[data-part="paw"]')?.getAttribute('d')).not.toBe(point)
    expect((idle.querySelector('svg') as SVGElement).style.getPropertyValue('--look-x')).toBe('1.000')
  })

  it('is decorative, and under Still scene changes pose without motion', () => {
    for (const pose of ['idle', 'happy'] as CharacterPose[]) {
      const c = salem(pose, true)
      expect(c.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
      expect(c.innerHTML).not.toMatch(/animate-|animation:/)
      cleanup()
    }
  })
})

describe('Fireflies gather and the finale (design §5.1, §8)', () => {
  it('the entry finishes in 2.0 s, or 0.4 s under Still scene', () => {
    vi.useFakeTimers()
    for (const [still, ms] of [
      [false, GATHER_MS],
      [true, GATHER_STILL_MS],
    ] as const) {
      const onDone = vi.fn()
      render(<FirefliesGather still={still} onDone={onDone} />)
      vi.advanceTimersByTime(ms - 1)
      expect(onDone).not.toHaveBeenCalled()
      vi.advanceTimersByTime(1)
      expect(onDone).toHaveBeenCalledTimes(1)
      cleanup()
    }
    expect(GATHER_MS).toBeLessThanOrEqual(2500)
  })

  it('the finale is decorative and has a still variant that shows the end state', () => {
    const { container } = render(<WildsFinale still onDone={() => undefined} />)
    expect(container.querySelector('[data-wilds-finale="still"]')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('[data-finale-lantern]')).toHaveLength(5)
  })
})
