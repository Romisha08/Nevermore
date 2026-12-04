import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const motionState = vi.hoisted(() => ({ reduced: false }))
vi.mock('framer-motion', () => ({
  useReducedMotion: () => motionState.reduced,
}))

import { WISP_PATH_LENGTH, WISP_STROKES, WISPS } from '../magicConfig'

import { MagicWisps } from './MagicWisps'

const all = (container: HTMLElement, selector: string) => [...container.querySelectorAll<SVGElement>(selector)]

beforeEach(() => {
  motionState.reduced = false
})

describe('MagicWisps', () => {
  it('draws on the shared 1600×900 artboard, cropped like the scene layers, and hidden from screen readers', () => {
    const { container } = render(<MagicWisps layer="back" />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('viewBox', '0 0 1600 900')
    expect(svg).toHaveAttribute('preserveAspectRatio', 'xMidYMid slice')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveClass('pointer-events-none')
  })

  it('splits the wisps between the castle layer and the foreground', () => {
    const back = render(<MagicWisps layer="back" />)
    const front = render(<MagicWisps layer="front" />)
    const backCount = all(back.container, '[data-wisp]').length
    const frontCount = all(front.container, '[data-wisp]').length
    expect(backCount).toBe(WISPS.filter((w) => w.layer === 'back').length)
    expect(frontCount).toBe(WISPS.filter((w) => w.layer === 'front').length)
    expect(backCount).toBeGreaterThan(0)
    expect(frontCount).toBeGreaterThan(0)
  })

  it('draws each wisp as a bright head with a fading tail, using only purple and lavender light', () => {
    const { container } = render(<MagicWisps layer="back" />)
    const strokes = all(container, '[data-wisp]')[0].querySelectorAll('[data-wisp-stroke]')
    expect(strokes).toHaveLength(WISP_STROKES.length)
    const lengths: number[] = WISP_STROKES.map((s) => s.length)
    const tail = WISP_STROKES[lengths.indexOf(Math.max(...lengths))]
    const head = WISP_STROKES[WISP_STROKES.length - 1]
    // The longest stroke (the tail) is the faintest; the head is the brightest.
    expect(tail.opacity).toBeLessThan(head.opacity)
    expect(Math.max(...WISP_STROKES.map((s) => s.opacity))).toBe(head.opacity)
    for (const stroke of WISP_STROKES) expect(['#9B6DFF', '#C4A8FF', '#EEF0F8']).toContain(stroke.colour)
    for (const path of strokes) expect(path).toHaveAttribute('pathLength', String(WISP_PATH_LENGTH))
  })

  it('moves every wisp on its own slow schedule', () => {
    const { container } = render(<MagicWisps layer="back" />)
    const firstStrokes = all(container, '[data-wisp]').map((g) => g.querySelector<SVGElement>('[data-wisp-stroke]'))
    for (const path of firstStrokes) expect(path).toHaveClass('animate-wisp-travel')
    const durations = firstStrokes.map((p) => parseFloat(p?.style.animationDuration ?? ''))
    expect(new Set(durations).size).toBe(durations.length)
    for (const d of durations) expect(d).toBeGreaterThanOrEqual(15)
  })

  it('keeps clear of the lantern at the bottom centre', () => {
    // No wisp point lies in the lantern's area: the middle third, below y 740.
    for (const wisp of WISPS) {
      const numbers = wisp.path.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
      for (let i = 0; i < numbers.length; i += 2) {
        const [x, y] = [numbers[i], numbers[i + 1]]
        expect(x > 533 && x < 1067 && y > 740, `${String(x)},${String(y)}`).toBe(false)
      }
    }
  })

  describe('with reduced motion', () => {
    beforeEach(() => {
      motionState.reduced = true
    })

    it('keeps every wisp visible but still', () => {
      const { container } = render(<MagicWisps layer="front" />)
      expect(all(container, '[data-wisp]').length).toBeGreaterThan(0)
      expect(container.querySelector('.animate-wisp-travel')).toBeNull()
      for (const path of all(container, '[data-wisp-stroke]')) {
        expect(path.style.strokeDashoffset).not.toBe('')
      }
    })
  })
})
