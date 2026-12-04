import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Hotspot } from './Hotspot'
import type { HotspotProps } from './Hotspot'
import { HOTSPOT_MIN_DIAMETER, hotspotName } from './hotspotName'

afterEach(() => {
  cleanup()
})

const base: HotspotProps = { id: 'pond', label: 'The moon pond', x: 800, y: 600, kind: 'activity', still: false, outline: '#9B6DFF', onActivate: () => undefined }

function spot(props: Partial<HotspotProps> = {}) {
  render(<Hotspot {...base} {...props} />)
  const el = document.querySelector<HTMLButtonElement>('[data-hotspot]')
  if (!el) throw new Error('no hotspot')
  return el
}

describe('Hotspot (design §3.8)', () => {
  it('is a real button that activates by click and keyboard', async () => {
    const onActivate = vi.fn()
    const el = spot({ onActivate })
    const user = userEvent.setup()
    await user.click(el)
    el.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onActivate).toHaveBeenCalledTimes(3)
    expect(el.tagName).toBe('BUTTON')
  })

  it('is never smaller than 124 world units (44 px on the smallest stage), nor 44 CSS px', () => {
    const el = spot({ diameter: 40 })
    expect(el.style.width).toBe(`${String((HOTSPOT_MIN_DIAMETER / 1600) * 100)}%`)
    expect(el.className).toMatch(/\bmin-h-touch-min\b/)
    expect(el.className).toMatch(/\bmin-w-touch-min\b/)
  })

  it('names its state in words and shows a done activity with a flame shape', () => {
    const el = spot({ state: 'done' })
    expect(el).toHaveAccessibleName('The moon pond, lantern lit')
    expect(el.querySelector('[data-glyph="flame"]')).not.toBeNull()
  })

  it('never mentions a count or threshold in its name', () => {
    for (const state of ['rest', 'discovered', 'done'] as const) {
      expect(hotspotName('Pond', 'activity', state)).not.toMatch(/\d|remaining|more|left/i)
    }
    expect(hotspotName('Owl', 'curiosity', 'done')).toBe('Owl')
  })

  it('glints for attention only when the scene may move', () => {
    expect(spot({ attention: true }).innerHTML).toContain('animate-realm-glint')
    cleanup()
    const still = spot({ attention: true, still: true })
    expect(still.innerHTML).not.toContain('animate-')
    expect(still.className).not.toMatch(/transition-transform/)
  })

  it('reports selection only for activities', () => {
    expect(spot({ selected: true })).toHaveAttribute('aria-pressed', 'true')
    cleanup()
    expect(spot({ kind: 'curiosity' })).not.toHaveAttribute('aria-pressed')
    expect(screen.getByRole('button')).toHaveAccessibleName('The moon pond')
  })
})
