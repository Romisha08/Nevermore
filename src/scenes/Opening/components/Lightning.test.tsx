import { createElement } from 'react'
import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('framer-motion', () => {
  const MOTION_PROPS = new Set(['animate', 'initial', 'transition', 'exit'])
  function MotionDiv(props: Record<string, unknown>) {
    const dom: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(props)) {
      if (key !== 'children' && !MOTION_PROPS.has(key)) dom[key] = value
    }
    dom['data-animate'] = JSON.stringify(props.animate ?? null)
    dom['data-transition'] = JSON.stringify(props.transition ?? null)
    return createElement('div', dom, props.children as ReactNode)
  }
  return { motion: { div: MotionDiv } }
})

import { LIGHTNING_GLOW_OPACITY, STORM_TINT_OPACITY } from '../stormConfig'

import { Lightning } from './Lightning'

const glow = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-lightning-glow]')
const tint = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-storm-tint]')

describe('Lightning', () => {
  it('shows nothing before the first strike', () => {
    const { container } = render(<Lightning strikeKey={0} stormTint={false} reducedMotion={false} />)
    expect(glow(container)).toBeNull()
    expect(tint(container)).toBeNull()
  })

  it('animates a 700 ms glow that never goes above 0.35', () => {
    const { container } = render(<Lightning strikeKey={1} stormTint={false} reducedMotion={false} />)
    const el = glow(container)
    const animate = JSON.parse(el?.getAttribute('data-animate') ?? '{}') as { opacity: number[] }
    const transition = JSON.parse(el?.getAttribute('data-transition') ?? '{}') as { duration: number }

    expect(animate.opacity).toEqual([0, 0.35, 0.12, 0])
    expect(Math.max(...LIGHTNING_GLOW_OPACITY)).toBe(0.35)
    expect(transition.duration).toBe(0.7)
  })

  it('brightens with mist-blue-light, never white', () => {
    const { container } = render(<Lightning strikeKey={1} stormTint={false} reducedMotion={false} />)
    const background = glow(container)?.style.background ?? ''
    expect(background).toContain('168, 200, 232')
    expect(background).not.toMatch(/255,\s*255,\s*255|#fff|white/i)
  })

  it('is hidden from screen readers', () => {
    const { container } = render(<Lightning strikeKey={1} stormTint={false} reducedMotion={false} />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  describe('with reduced motion', () => {
    it('never renders the animated glow', () => {
      const { container } = render(<Lightning strikeKey={3} stormTint={false} reducedMotion />)
      expect(glow(container)).toBeNull()
    })

    it('shows the static tint at exactly 15% with no transition', () => {
      const { container } = render(<Lightning strikeKey={0} stormTint reducedMotion />)
      const el = tint(container)
      expect(el).not.toBeNull()
      expect(STORM_TINT_OPACITY).toBe(0.15)
      expect(el?.style.opacity).toBe('0.15')
      expect(el?.style.transition).toBe('none')
      expect(el?.hasAttribute('data-animate')).toBe(false)
    })

    it('removes the tint when it switches off', () => {
      const { container, rerender } = render(<Lightning strikeKey={0} stormTint reducedMotion />)
      rerender(<Lightning strikeKey={0} stormTint={false} reducedMotion />)
      expect(tint(container)).toBeNull()
    })
  })
})
