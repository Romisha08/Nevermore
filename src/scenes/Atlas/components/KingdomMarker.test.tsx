import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { REALM_IDS } from '@core/types/realm'

import { pointerDown, pointerEnter, pointerLeave } from '../pointerTestKit'

import { KingdomMarker } from './KingdomMarker'
import type { KingdomMarkerProps } from './KingdomMarker'
import { KINGDOM_LETTERING } from './kingdomTypography'
import { circleStyle } from './markerStyle'

afterEach(cleanup)

function renderMarker(over: Partial<KingdomMarkerProps> = {}) {
  const props: KingdomMarkerProps = {
    id: 'midnight-athenaeum',
    name: 'The Midnight Athenaeum',
    status: 'unvisited',
    position: { x: 1450, y: 474, r: 170 },
    shown: false,
    showLabel: true,
    labelPx: 16,
    moving: true,
    onHover: vi.fn(),
    onFocusChange: vi.fn(),
    onActivate: vi.fn(),
    ...over,
  }
  render(
    <ul>
      <KingdomMarker {...props} />
    </ul>,
  )
  return { props, button: screen.getByRole('button') }
}

const pointer = (type: 'pointerenter' | 'pointerleave' | 'pointerdown', el: Element, pointerType: string) => {
  const fire = { pointerenter: pointerEnter, pointerleave: pointerLeave, pointerdown: pointerDown }[type]
  fire(el, pointerType)
}

describe('KingdomMarker (task E1, hover for details, click to enter)', () => {
  it('names the kingdom with its status, and contains the visible name', () => {
    expect(renderMarker().button).toHaveAccessibleName('The Midnight Athenaeum, not explored yet')
    cleanup()
    expect(renderMarker({ status: 'visited' }).button).toHaveAccessibleName('The Midnight Athenaeum, visited')
  })

  it('shows a sparkle when unvisited and a lantern when visited (shape, not colour)', () => {
    renderMarker()
    expect(document.querySelector('[data-glyph="unvisited"] path')).not.toBeNull()
    cleanup()
    renderMarker({ status: 'visited' })
    expect(document.querySelector('[data-glyph="visited"] rect')).not.toBeNull()
  })

  it('a mouse pointing at it asks for details; leaving lets them go; touch hover is ignored', () => {
    const { props, button } = renderMarker()
    pointer('pointerenter', button, 'mouse')
    pointer('pointerleave', button, 'mouse')
    pointer('pointerenter', button, 'touch')
    expect(props.onHover).toHaveBeenCalledTimes(2)
    expect(props.onHover).toHaveBeenNthCalledWith(1, 'midnight-athenaeum')
    expect(props.onHover).toHaveBeenNthCalledWith(2, null)
  })

  it('reports keyboard focus, so details show for keyboard users too', () => {
    const { props, button } = renderMarker()
    fireEvent.focus(button)
    fireEvent.blur(button)
    expect(props.onFocusChange).toHaveBeenNthCalledWith(1, 'midnight-athenaeum', true)
    expect(props.onFocusChange).toHaveBeenNthCalledWith(2, 'midnight-athenaeum', false)
  })

  it('a click is a mouse activation, Enter or Space a keyboard one, a tap a touch one', () => {
    const { props, button } = renderMarker()
    pointer('pointerdown', button, 'mouse')
    fireEvent.click(button, { detail: 1 })
    fireEvent.click(button, { detail: 0 })
    pointer('pointerdown', button, 'touch')
    fireEvent.click(button, { detail: 1 })
    expect(vi.mocked(props.onActivate).mock.calls.map((c) => c[1])).toEqual(['mouse', 'keyboard', 'touch'])
  })

  it('has identical affordances visited or not: pointer cursor, focus ring, never disabled', () => {
    for (const status of ['unvisited', 'visited'] as const) {
      const { button } = renderMarker({ status })
      expect(button.className).toContain('cursor-pointer')
      expect(button).toBeEnabled()
      expect(button).not.toHaveAttribute('aria-disabled')
      expect(button.querySelector('.group-focus-visible\\:block')).not.toBeNull()
      cleanup()
    }
  })

  it('lifts the name with the island and turns it gold while shown, and points to the details', () => {
    const { button } = renderMarker({ shown: true })
    const lift = button.querySelector('[data-label]')?.parentElement as HTMLElement
    expect(lift.style.transform).toContain('var(--cam-s')
    expect(button).toHaveAttribute('aria-describedby', 'atlas-panel')
    expect((button.querySelector('[data-label]') as HTMLElement).style.textShadow).toContain('244 168 50')
    cleanup()
    const still = renderMarker({ shown: true, moving: false })
    expect((still.button.querySelector('[data-label]')?.parentElement as HTMLElement).style.transform).toBe('none')
  })

  it('writes names as lettering, not boxed labels: no background plate or border', () => {
    const { button } = renderMarker()
    const label = button.querySelector('[data-label]') as HTMLElement
    expect(label.className).not.toMatch(/\bbg-|\bborder\b|rounded/)
    expect(label.style.textShadow).not.toBe('')
  })

  it('gives each of the six kingdoms its own lettering, never smaller than the base label', () => {
    const families = new Set(REALM_IDS.map((id) => KINGDOM_LETTERING[id].fontFamily))
    expect(families.size).toBe(6)
    for (const id of REALM_IDS) {
      expect(KINGDOM_LETTERING[id].scale).toBeGreaterThanOrEqual(0.95)
      expect(KINGDOM_LETTERING[id].fontFamily).toMatch(/(serif|cursive|sans-serif)$/)
      expect(KINGDOM_LETTERING[id].fontFamily).not.toMatch(/Old English|Blackletter|Fraktur/i)
    }
    const { button } = renderMarker({ id: 'clockwork-crypt', name: 'The Clockwork Crypt', labelPx: 18 })
    const label = button.querySelector('[data-label]') as HTMLElement
    expect(label.dataset.lettering).toBe('clockwork-crypt')
    expect(label.style.fontFamily).toContain('Copperplate')
    expect(parseFloat(label.style.fontSize)).toBeGreaterThanOrEqual(17)
  })

  it('floats the unvisited sparkle only in full detail, never in lite or reduced motion', () => {
    const full = renderMarker({ floatGlyph: true })
    expect(full.button.querySelector('[data-glyph]')?.className).toContain('animate-float')
    cleanup()
    const lite = renderMarker({ floatGlyph: false })
    expect(lite.button.querySelector('[data-glyph]')?.className).not.toContain('animate-float')
  })

  it('leans east and west names toward the map centre on small maps, so they stay on screen', () => {
    const east = renderMarker({ showLabel: false, shown: true, labelAlign: 'end' })
    expect(east.button.querySelector('[data-label]')?.className).toContain('right-0')
    cleanup()
    const west = renderMarker({ showLabel: false, shown: true, labelAlign: 'start' })
    expect(west.button.querySelector('[data-label]')?.className).toContain('left-0')
  })

  it('hides the name on small maps but keeps it in the DOM, and shows it while shown', () => {
    const small = renderMarker({ showLabel: false })
    expect(small.button.querySelector('[data-label]')).toHaveClass('sr-only')
    cleanup()
    const shown = renderMarker({ showLabel: false, shown: true })
    expect(shown.button.querySelector('[data-label]')).not.toHaveClass('sr-only')
  })

  it('follows the camera through CSS variables, with a hit area of at least 44 px', () => {
    const s = circleStyle(1450, 474, 170)
    expect(s.left).toBe('calc(var(--cam-x, 0px) + 1450px * var(--cam-s, 0))')
    expect(s.width).toBe('max(44px, calc(340px * var(--cam-s, 0)))')
  })
})
