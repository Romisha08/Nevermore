import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { COLOR_INK_BLACK, COLOR_PARCHMENT_MID } from '@core/tokens'

import { AtlasTitle } from './AtlasTitle'
import { ScreenFrame } from './ScreenFrame'

afterEach(cleanup)

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe('ScreenFrame (task C3, viewport frame)', () => {
  it('frames the whole viewport: vignette, four corners, moon and, on large screens, the compass', () => {
    const { container } = render(<ScreenFrame large />)
    const root = container.querySelector('[data-atlas-frame]') as HTMLElement
    expect(root.className).toContain('inset-0')
    expect(container.querySelectorAll('[data-frame="corner"]')).toHaveLength(4)
    expect(container.querySelector('[data-frame="moon"]')).not.toBeNull()
    expect(container.querySelector('[data-frame="compass"]')).not.toBeNull()
    expect(container.querySelector('[data-frame="vignette"]')).not.toBeNull()
  })

  it('drops the compass on small screens and moves the moon beside the map tools', () => {
    const { container } = render(<ScreenFrame large={false} />)
    expect(container.querySelector('[data-frame="compass"]')).toBeNull()
    expect((container.querySelector('[data-frame="moon"]') as HTMLElement).style.right).toBe('60px')
  })

  it('never takes a click and is hidden from assistive technology', () => {
    const { container } = render(<ScreenFrame large />)
    const root = container.querySelector('[data-atlas-frame]') as HTMLElement
    expect(root.className).toContain('pointer-events-none')
    expect(root).toHaveAttribute('aria-hidden', 'true')
    for (const img of root.querySelectorAll('img')) expect(img).toHaveAttribute('alt', '')
    expect(screen.queryByRole('heading')).toBeNull()
  })
})

describe('AtlasTitle (task C3)', () => {
  it('is the one h1, a visible cartouche heading the dock on large screens', () => {
    const { container } = render(<AtlasTitle visible placement="dock" headingPx={28} />)
    const headings = screen.getAllByRole('heading', { level: 1 })
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent('The Enchanted Atlas')
    expect(headings[0].style.fontSize).toBe('28px')
    expect(container.querySelector('[data-atlas-title="dock"]')).not.toBeNull()
  })

  it('stays in the DOM but visually hidden on small screens', () => {
    render(<AtlasTitle visible={false} placement="stage" headingPx={24} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('sr-only')
  })

  it('never uses a heading smaller than 24 px', () => {
    render(<AtlasTitle visible placement="stage" headingPx={18} />)
    expect(screen.getByRole('heading', { level: 1 }).style.fontSize).toBe('24px')
  })

  it('meets 4.5:1 contrast for the heading text (ink-black on parchment-mid)', () => {
    const [hi, lo] = [luminance(COLOR_PARCHMENT_MID), luminance(COLOR_INK_BLACK)]
    expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(4.5)
  })
})
