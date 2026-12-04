import { createElement } from 'react'
import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Framer Motion stand-in: plain elements that record their animation props.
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
      dom['data-transition'] = JSON.stringify(props.transition ?? null)
      return createElement(tag, dom, props.children as ReactNode)
    }
  return {
    motion: { div: make('div'), img: make('img') },
    useReducedMotion: () => motionState.reduced,
  }
})

import { Morrow } from './Morrow'
import type { MorrowMood } from './Morrow'

function renderMorrow(mood?: MorrowMood) {
  const result = render(<Morrow mood={mood} />)
  const image = () => {
    const img = result.container.querySelector('img')
    if (!img) throw new Error('Morrow image missing')
    return img
  }
  const animate = () => JSON.parse(image().getAttribute('data-animate') ?? 'null') as Record<string, unknown>
  const transition = () => JSON.parse(image().getAttribute('data-transition') ?? 'null') as Record<string, unknown>
  return { ...result, image, animate, transition }
}

beforeEach(() => {
  motionState.reduced = false
})

describe('Morrow', () => {
  it('renders the artwork as a decorative image', () => {
    const { image } = renderMorrow()
    expect(image()).toHaveAttribute('alt', '')
    expect(image()).toHaveAttribute('aria-hidden', 'true')
  })

  it('uses the final transparent PNG artwork', () => {
    const { image } = renderMorrow()
    expect(image().getAttribute('src')).toMatch(/morrow-transparent\.png$/)
  })

  it('is 180 px tall by default, in a square box matching the 1:1 artwork', () => {
    const { container } = renderMorrow()
    const root = container.querySelector<HTMLElement>('[data-morrow]')
    expect(root?.style.height).toBe('180px')
    expect(root?.style.width).toBe('180px')
  })

  it('never crops or stretches the character', () => {
    const { image } = renderMorrow()
    expect(image()).toHaveClass('object-contain', 'h-full', 'w-full')
  })

  it('floats and glows while idle', () => {
    const { container } = renderMorrow('idle')
    expect(container.querySelector('.animate-float')).not.toBeNull()
    expect(container.querySelector('.animate-glow-pulse')).not.toBeNull()
  })

  it('bobs once (scale 1 → 1.06 → 1 over 300 ms) when speaking', () => {
    const { animate, transition, rerender } = renderMorrow('idle')
    expect(animate()).toMatchObject({ scale: 1 })

    rerender(<Morrow mood="speaking" />)
    expect(animate()).toMatchObject({ scale: [1, 1.06, 1] })
    expect(transition()).toMatchObject({ duration: 0.3 })
  })

  it('twirls with a slight lift over 600 ms when happy', () => {
    const { animate, transition } = renderMorrow('happy')
    expect(animate()).toMatchObject({ rotate: [-8, 8, 0], y: [0, -10, 0] })
    expect(transition()).toMatchObject({ duration: 0.6 })
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('does not float or pulse while idle', () => {
      const { container } = renderMorrow('idle')
      expect(container.querySelector('.animate-float')).toBeNull()
      expect(container.querySelector('.animate-glow-pulse')).toBeNull()
    })

    it.each<MorrowMood>(['speaking', 'happy'])('uses an opacity pulse instead of movement when %s', (mood) => {
      const { animate } = renderMorrow(mood)
      expect(animate()).toEqual({ opacity: [1, 0.65, 1] })
      expect(animate()).not.toHaveProperty('scale')
      expect(animate()).not.toHaveProperty('rotate')
      expect(animate()).not.toHaveProperty('y')
    })
  })
})
