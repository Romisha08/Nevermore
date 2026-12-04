import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { EnvironmentProps, RestorationLevel } from '@core/realm/types'

import { WildsEnvironment } from './WildsEnvironment'

vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
})

const base: EnvironmentProps = { completed: new Set(), level: 0, focusId: null, revealing: null, poke: null, detail: 'full', still: false, paused: false }
const env = (props: Partial<EnvironmentProps> = {}) => {
  const { container } = render(<WildsEnvironment {...base} {...props} />)
  return container
}
const attr = (c: HTMLElement, sel: string, name: string) => c.querySelector(sel)?.getAttribute(name)

/** Every running loop: animate-* classes plus inline animations. */
function animated(c: HTMLElement): number {
  return [...c.querySelectorAll('*')].filter((el) => /(^|\s)animate-/.test(el.getAttribute('class') ?? '') || (el as HTMLElement).style.animation !== '').length
}

describe('Whispering Wilds environment (design §5.1)', () => {
  it('shows all eight layers, decorative only', () => {
    const c = env()
    for (const name of ['l0-sky', 'l1-tree', 'l2-treeline', 'l3-mid', 'l4-path', 'l5-trunks', 'l6-foreground', 'l7-vignette']) {
      expect(c.querySelector(`[data-layer="${name}"]`), name).toHaveAttribute('aria-hidden', 'true')
    }
    expect(c.querySelectorAll('button, a, [tabindex]')).toHaveLength(0)
  })

  it('level 0 is dormant: no glow, grove, carvings, glints or golden leaves', () => {
    const c = env()
    expect(attr(c, '[data-path-glow]', 'data-path-glow')).toBe('false')
    expect(attr(c, '[data-grove]', 'data-grove')).toBe('false')
    expect(attr(c, '[data-carvings]', 'data-carvings')).toBe('false')
    expect(attr(c, '[data-canopy-glints]', 'data-canopy-glints')).toBe('false')
    expect(attr(c, '[data-golden-leaves]', 'data-golden-leaves')).toBe('false')
  })

  it.each([
    ['lost-forest-paths', '[data-path-glow]', 'data-path-glow'],
    ['lost-forest-paths', '[data-grove]', 'data-grove'],
    ['firefly-sequence', '[data-canopy-glints]', 'data-canopy-glints'],
    ['ancient-tree-riddles', '[data-carvings]', 'data-carvings'],
  ])('%s done shows its own reveal (%s) and nothing else wakes', (id, sel, name) => {
    const c = env({ completed: new Set([id]), level: 1 })
    expect(attr(c, sel, name)).toBe('true')
    expect(attr(c, '[data-golden-leaves]', 'data-golden-leaves')).toBe('false')
  })

  it.each([2, 3] as RestorationLevel[])('level %i: the tree is awake, lanterns and windows lit', (level) => {
    const c = env({ completed: new Set(['lost-forest-paths', 'firefly-sequence']), level })
    expect(c.querySelector('[data-wilds-env]')).toHaveAttribute('data-awake', 'true')
    expect(attr(c, '[data-golden-leaves]', 'data-golden-leaves')).toBe('true')
    expect(attr(c, '[data-windows-lit]', 'data-windows-lit')).toBe('true')
    expect(c.querySelectorAll('[data-lantern-lit="true"]')).toHaveLength(2)
    expect(c.querySelector('[data-backlight]')).not.toBeNull()
    expect(c.querySelectorAll('[data-falling-leaf]')).toHaveLength(level === 3 ? 6 : 0)
  })

  it('keeps animated elements within 60 (full) and 20 (lite), and none under Still scene', () => {
    const done = new Set(['lost-forest-paths', 'firefly-sequence', 'ancient-tree-riddles'])
    expect(animated(env({ completed: done, level: 3 }))).toBeLessThanOrEqual(60)
    cleanup()
    expect(animated(env({ completed: done, level: 3, detail: 'lite' }))).toBeLessThanOrEqual(20)
    cleanup()
    expect(animated(env({ completed: done, level: 3, still: true }))).toBe(0)
  })

  it('a curiosity reacts each time it is touched', () => {
    const { container, rerender } = render(<WildsEnvironment {...base} poke={{ id: 'owl', n: 1 }} />)
    expect(container.querySelector('[data-curiosities] [data-poked="true"]')).not.toBeNull()
    rerender(<WildsEnvironment {...base} poke={{ id: 'pond', n: 2 }} />)
    expect(container.querySelectorAll('[data-curiosities] [data-poked="true"]').length).toBeGreaterThanOrEqual(1)
  })

  it.each([
    ['lost-forest-paths', 'moonlit blue'],
    ['firefly-sequence', 'warm amber'],
    ['ancient-tree-riddles', 'deep emerald'],
  ])('opening %s shows its own location (%s), and only that one', (id) => {
    const c = env({ focusId: id })
    expect(c.querySelectorAll('[data-activity-location]')).toHaveLength(1)
    expect(c.querySelector(`[data-location="${id}"]`)).toHaveAttribute('aria-hidden', 'true')
  })

  it('the trail starts at the START HERE headstone and runs in continuous slabs', () => {
    const c = env()
    expect(c.querySelector('[data-start-marker]')?.textContent).toMatch(/START\s*HERE/)
    expect(c.querySelectorAll('[data-slab]').length).toBeGreaterThanOrEqual(12)
  })
})
