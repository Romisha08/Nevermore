import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FireflySprite } from './FireflySprite'

describe('FireflySprite', () => {
  it('draws a delicate insect: one pair of faint wings, a tiny thorax and a segmented glowing abdomen', () => {
    const { container } = render(<FireflySprite size={20} variant={0} reduceMotion={false} />)
    const body = container.querySelector('[data-firefly-body]')
    expect(body).toHaveAttribute('aria-hidden', 'true')
    expect(body).toHaveAttribute('width', '20')
    // 2 wings + thorax + abdomen are ellipses; no head circle and no antennae.
    expect(body?.querySelectorAll('ellipse')).toHaveLength(4)
    expect(body?.querySelectorAll('circle')).toHaveLength(0)
    expect(body?.querySelectorAll('path')).toHaveLength(1)
    // Faint translucent wings with a soft violet outline.
    const wing = body?.querySelector('ellipse')
    expect(Number(wing?.getAttribute('fill-opacity'))).toBeLessThan(0.2)
    expect(wing).toHaveAttribute('stroke', '#C4A8FF')
    // The abdomen is lit by a lavender gradient.
    const abdomen = [...(body?.querySelectorAll('ellipse') ?? [])].find((e) => e.getAttribute('fill')?.startsWith('url(#'))
    expect(abdomen).toBeDefined()
    const stops = [...(body?.querySelectorAll('stop') ?? [])].map((s) => s.getAttribute('stop-color'))
    expect(stops).toEqual(['#FBF7EE', '#C4A8FF', '#9B6DFF'])
  })

  it('opts out of the global svg max-width, which would collapse the insect inside its zero-width anchor', () => {
    const { container } = render(<FireflySprite size={20} variant={0} reduceMotion={false} />)
    expect(container.querySelector('[data-firefly-body]')).toHaveClass('max-w-none')
  })

  it('gives every firefly its own gradient id, so many can share a page', () => {
    const { container } = render(
      <>
        <FireflySprite size={20} variant={0} reduceMotion={false} />
        <FireflySprite size={20} variant={1} reduceMotion={false} />
      </>,
    )
    const ids = [...container.querySelectorAll('radialGradient')].map((g) => g.id)
    expect(new Set(ids).size).toBe(2)
    for (const id of ids) expect(id).toMatch(/^[a-zA-Z0-9_-]+$/)
  })

  it('varies heading, wing size and glow slightly between fireflies', () => {
    const looks = [0, 1, 2, 3].map((variant) => {
      const { container } = render(<FireflySprite size={20} variant={variant} reduceMotion={false} />)
      const body = container.querySelector<SVGElement>('[data-firefly-body]')
      return `${body?.style.rotate ?? ''}|${body?.querySelector('g')?.getAttribute('transform') ?? ''}`
    })
    expect(new Set(looks).size).toBe(4)
  })

  it('adds a few twinkling sparkles only when asked', () => {
    const plain = render(<FireflySprite size={20} variant={0} reduceMotion={false} />)
    expect(plain.container.querySelectorAll('[data-firefly-sparkle]')).toHaveLength(0)

    const sparkly = render(<FireflySprite size={20} variant={0} sparkles reduceMotion={false} />)
    const sparkles = sparkly.container.querySelectorAll('[data-firefly-sparkle]')
    expect(sparkles).toHaveLength(3)
    for (const s of sparkles) expect(s).toHaveClass('animate-firefly-sparkle')
  })

  it('keeps sparkles visible but still under reduced motion', () => {
    const { container } = render(<FireflySprite size={20} variant={0} sparkles reduceMotion />)
    const sparkles = container.querySelectorAll('[data-firefly-sparkle]')
    expect(sparkles).toHaveLength(3)
    expect(container.querySelector('.animate-firefly-sparkle')).toBeNull()
  })
})
