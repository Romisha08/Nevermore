import { createElement } from 'react'
import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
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
      dom['data-transition'] = JSON.stringify(props.transition ?? null)
      return createElement(tag, dom, props.children as ReactNode)
    }
  return {
    motion: { div: make('div'), img: make('img') },
    useReducedMotion: () => motionState.reduced,
  }
})

import { APPROACH_SCALE, PORTRAIT_SKY_POSITION_CLASS, STORM_SCENE_LABEL, approachScale } from '../stormConfig'

import { StormBackdrop } from './StormBackdrop'

function layers(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>('[data-layer]')]
}

function layer(container: HTMLElement, name: string) {
  return container.querySelector<HTMLElement>(`[data-layer="${name}"]`)
}

function animated(element: HTMLElement | null) {
  return JSON.parse(element?.getAttribute('data-animate') ?? 'null') as Record<string, number> | null
}

beforeEach(() => {
  motionState.reduced = false
})

describe('StormBackdrop', () => {
  it('has one accessible description for the artwork', () => {
    render(<StormBackdrop approaching={false} doorsOpen={false} />)
    expect(screen.getByRole('img', { name: STORM_SCENE_LABEL })).toBeInTheDocument()
  })

  it('hides every layer image from screen readers', () => {
    const { container } = render(<StormBackdrop approaching doorsOpen />)
    const images = [...container.querySelectorAll('img')]
    expect(images.length).toBeGreaterThanOrEqual(8)
    for (const image of images) {
      expect(image).toHaveAttribute('alt', '')
      expect(image).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('renders the layers back to front in the design order', () => {
    const { container } = render(
      <StormBackdrop approaching doorsOpen rain={<div data-layer="rain" />} />,
    )
    expect(layers(container).map((el) => el.dataset.layer)).toEqual([
      'sky',
      'moon',
      'lightning',
      'cloudsBack',
      'hill',
      'castle',
      'windows',
      'doorGlow',
      'magicBack',
      'cloudsFront',
      'fog',
      'magicFront',
      'rain',
      'vignette',
    ])
  })

  it('places the magic layers around the castle and in the foreground, moving with them in the approach', () => {
    const { container } = render(
      <StormBackdrop
        approaching
        doorsOpen={false}
        magicBack={<div data-testid="magic-back" />}
        magicFront={<div data-testid="magic-front" />}
      />,
    )
    expect(layer(container, 'magicBack')?.querySelector('[data-testid="magic-back"]')).not.toBeNull()
    expect(layer(container, 'magicFront')?.querySelector('[data-testid="magic-front"]')).not.toBeNull()
    expect(animated(layer(container, 'magicBack'))).toEqual({ scale: APPROACH_SCALE.castle })
    expect(animated(layer(container, 'magicFront'))).toEqual({ scale: APPROACH_SCALE.fog })
  })

  it('shows the door glow only once the doors are open', () => {
    const { container, rerender } = render(<StormBackdrop approaching doorsOpen={false} />)
    expect(layer(container, 'doorGlow')).toBeNull()

    rerender(<StormBackdrop approaching doorsOpen />)
    expect(layer(container, 'doorGlow')).not.toBeNull()
  })

  it('shows the door glow immediately after a skip', () => {
    const { container } = render(<StormBackdrop approaching doorsOpen instant />)
    const glow = layer(container, 'doorGlow')?.querySelector('img') ?? null
    expect(glow).not.toBeNull()
    expect(glow?.getAttribute('data-transition')).toBe(JSON.stringify({ duration: 0 }))
  })

  it('scales each layer toward the doors during the approach', () => {
    const { container } = render(<StormBackdrop approaching doorsOpen={false} />)
    expect(animated(layer(container, 'castle'))).toEqual({ scale: APPROACH_SCALE.castle })
    expect(animated(layer(container, 'sky'))).toEqual({ scale: APPROACH_SCALE.sky })
    expect(animated(layer(container, 'fog'))).toEqual({ scale: APPROACH_SCALE.fog })
  })

  it('stays at scale 1 before the approach', () => {
    const { container } = render(<StormBackdrop approaching={false} doorsOpen={false} />)
    for (const el of layers(container).filter((l) => l.hasAttribute('data-animate'))) {
      expect(animated(el)).toEqual({ scale: 1 })
    }
  })

  it('renders end scales with no transition after a skip', () => {
    const { container } = render(<StormBackdrop approaching doorsOpen instant />)
    const castle = layer(container, 'castle')
    expect(animated(castle)).toEqual({ scale: APPROACH_SCALE.castle })
    expect(castle?.getAttribute('data-transition')).toBe(JSON.stringify({ duration: 0 }))
  })

  describe('portrait framing', () => {
    function setPortrait(matches: boolean) {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: vi.fn((query: string) => ({
          matches,
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      })
    }

    afterEach(() => {
      // jsdom has no matchMedia; remove the stand-in again.
      Reflect.deleteProperty(window, 'matchMedia')
    })

    it('makes the approach gentler in portrait, so the side turrets stay on screen', () => {
      expect(approachScale('castle', false)).toBe(1.25)
      expect(approachScale('castle', true)).toBe(1.125)
      expect(approachScale('fog', true)).toBeCloseTo(1.175)

      setPortrait(true)
      const { container } = render(<StormBackdrop approaching doorsOpen={false} />)
      expect(animated(layer(container, 'castle'))).toEqual({ scale: 1.125 })
    })

    it('keeps the full desktop approach in landscape', () => {
      setPortrait(false)
      const { container } = render(<StormBackdrop approaching doorsOpen={false} />)
      expect(animated(layer(container, 'castle'))).toEqual({ scale: APPROACH_SCALE.castle })
    })

    it('moves the moon and its clouds toward the centre only in portrait (CSS orientation variant)', () => {
      const { container } = render(<StormBackdrop approaching={false} doorsOpen={false} />)
      for (const name of ['moon', 'cloudsBack', 'cloudsFront']) {
        expect(layer(container, name)?.querySelector('img')).toHaveClass(PORTRAIT_SKY_POSITION_CLASS)
      }
      expect(layer(container, 'castle')?.querySelector('img')).not.toHaveClass(PORTRAIT_SKY_POSITION_CLASS)
    })
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('never scales a layer', () => {
      const { container } = render(<StormBackdrop approaching doorsOpen />)
      const scaled = layers(container).filter((l) => (animated(l)?.scale ?? 1) !== 1)
      expect(scaled).toHaveLength(0)
    })

    it('brightens the scene from 85% to 100% instead', () => {
      const { container, rerender } = render(<StormBackdrop approaching={false} doorsOpen={false} />)
      expect(animated(layer(container, 'reducedMotionDim'))).toEqual({ opacity: 0.15 })

      rerender(<StormBackdrop approaching doorsOpen={false} />)
      expect(animated(layer(container, 'reducedMotionDim'))).toEqual({ opacity: 0 })
    })

    it('stops the moon, window and cloud loops', () => {
      const { container } = render(<StormBackdrop approaching doorsOpen />)
      expect(container.querySelector('.animate-glow-pulse')).toBeNull()
      expect(container.querySelector('.animate-flicker')).toBeNull()
      expect(container.querySelector('.animate-fog-drift')).toBeNull()
    })
  })
})
