import { createElement } from 'react'
import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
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
      dom['data-initial'] = JSON.stringify(props.initial ?? null)
      dom['data-animate'] = JSON.stringify(props.animate ?? null)
      dom['data-transition'] = JSON.stringify(props.transition ?? null)
      return createElement(tag, dom, props.children as ReactNode)
    }
  return {
    motion: { div: make('div'), p: make('p') },
    useReducedMotion: () => motionState.reduced,
  }
})

import { TITLE_VIGNETTE } from '../stormConfig'

import { TitleReveal } from './TitleReveal'

type Json = Record<string, unknown> | false | null

function part(container: HTMLElement, name: string) {
  const element = container.querySelector<HTMLElement>(`[data-title-${name}]`)
  if (!element) throw new Error(`missing title part: ${name}`)
  return {
    element,
    initial: JSON.parse(element.getAttribute('data-initial') ?? 'null') as Json,
    animate: JSON.parse(element.getAttribute('data-animate') ?? 'null') as Json,
    transition: JSON.parse(element.getAttribute('data-transition') ?? 'null') as Record<string, unknown> | null,
  }
}

beforeEach(() => {
  motionState.reduced = false
})

describe('TitleReveal', () => {
  it('shows NEVERMORE as the level-1 heading', () => {
    render(<TitleReveal />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('NEVERMORE')
  })

  it('shows the subtitle as real text', () => {
    render(<TitleReveal />)
    expect(screen.getByText("The Curious Children's Society")).toBeInTheDocument()
  })

  it('hides the crest and vignette from screen readers', () => {
    const { container } = render(<TitleReveal />)
    expect(part(container, 'crest').element).toHaveAttribute('aria-hidden', 'true')
    expect(part(container, 'vignette').element).toHaveAttribute('aria-hidden', 'true')
  })

  it('uses parchment-light text on a night-deep vignette of at least 60%', () => {
    const { container } = render(<TitleReveal />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-parchment-light')
    expect(part(container, 'vignette').element).toBeInTheDocument()
    // jsdom can't parse gradients, so check the configured gradient itself.
    const alphas = [...TITLE_VIGNETTE.matchAll(/rgba\(13, 10, 26, ([\d.]+)\)/g)].map((m) => Number(m[1]))
    // The two inner stops cover the text; the last stop fades out at the edge.
    expect(alphas.slice(0, -1).every((alpha) => alpha >= 0.6)).toBe(true)
  })

  it('raises the heading 12 px while it fades in over 1.2 s', () => {
    const { container } = render(<TitleReveal />)
    const heading = part(container, 'heading')
    expect(heading.initial).toEqual({ opacity: 0, y: 12 })
    expect(heading.animate).toEqual({ opacity: 1, y: 0 })
    expect(heading.transition).toMatchObject({ duration: 1.2 })
  })

  it('fades the subtitle in 0.6 s after the heading', () => {
    const { container } = render(<TitleReveal />)
    const subtitle = part(container, 'subtitle')
    expect(subtitle.initial).toEqual({ opacity: 0 })
    expect(subtitle.transition).toMatchObject({ delay: 0.6 })
  })

  it('applies no vertical movement with reduced motion', () => {
    motionState.reduced = true
    const { container } = render(<TitleReveal />)
    const heading = part(container, 'heading')
    expect(heading.initial).toEqual({ opacity: 0 })
    expect(heading.animate).toEqual({ opacity: 1 })
  })

  it('renders the final state with no entry animation after Skip', () => {
    const { container } = render(<TitleReveal skipped />)
    for (const name of ['vignette', 'heading', 'subtitle']) {
      const element = part(container, name)
      expect(element.initial).toBe(false)
      expect(element.transition).toEqual({ duration: 0 })
    }
  })
})
