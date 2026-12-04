import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { EnvironmentProps } from '@core/realm/types'

import { AthenaeumEnvironment } from './AthenaeumEnvironment'

vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
})

const base: EnvironmentProps = { completed: new Set(), level: 0, focusId: null, revealing: null, poke: null, detail: 'full', still: false, paused: false }
const env = (props: Partial<EnvironmentProps> = {}) => render(<AthenaeumEnvironment {...base} {...props} />).container
const attr = (c: HTMLElement, sel: string, name: string) => c.querySelector(sel)?.getAttribute(name)
const ALL = new Set(['letter-hunt', 'words-come-alive', 'broken-storybook'])

/** Every running loop: animate-* classes plus inline animations. */
function animated(c: HTMLElement): number {
  return [...c.querySelectorAll('*')].filter((el) => /(^|\s)animate-/.test(el.getAttribute('class') ?? '') || (el as HTMLElement).style.animation !== '').length
}

describe('Midnight Athenaeum environment (design §5.2)', () => {
  it('shows all eight layers, decorative only', () => {
    const c = env()
    for (const name of ['l0-window', 'l1-atrium', 'l2-far-shelves', 'l3-mid-shelves', 'l4-floor', 'l5-near-cases', 'l6-foreground', 'l7-vignette']) {
      expect(c.querySelector(`[data-layer="${name}"]`), name).toHaveAttribute('aria-hidden', 'true')
    }
    expect(c.querySelectorAll('button, a, [tabindex]')).toHaveLength(0)
  })

  it('level 0 is dormant: dull glass, gaps, closed door, empty books, flat storybook', () => {
    const c = env()
    expect(attr(c, '[data-glass-lit]', 'data-glass-lit')).toBe('false')
    expect(attr(c, '[data-shelf-refilled]', 'data-shelf-refilled')).toBe('false')
    expect(attr(c, '[data-magic-door]', 'data-magic-door')).toBe('closed')
    expect(c.querySelector('[data-empty-books]')).not.toBeNull()
    expect(attr(c, '[data-story-pages]', 'data-story-pages')).toBe('flat')
    expect(attr(c, '[data-word-creatures]', 'data-word-creatures')).toBe('false')
  })

  it.each([
    ['letter-hunt', '[data-shelf-refilled]', 'data-shelf-refilled', 'true'],
    ['letter-hunt', '[data-magic-door]', 'data-magic-door', 'open'],
    ['words-come-alive', '[data-word-creatures]', 'data-word-creatures', 'true'],
    ['broken-storybook', '[data-story-pages]', 'data-story-pages', 'lifted'],
  ])('%s done shows its own reveal (%s) and the glass stays dull', (id, sel, name, value) => {
    const c = env({ completed: new Set([id]), level: 1 })
    expect(attr(c, sel, name)).toBe(value)
    expect(attr(c, '[data-glass-lit]', 'data-glass-lit')).toBe('false')
  })

  it('level 2 lights the stained glass, opens the storybook and brings the gold glyphs; level 3 adds page-birds', () => {
    const c2 = env({ completed: new Set(['letter-hunt', 'words-come-alive']), level: 2 })
    expect(attr(c2, '[data-glass-lit]', 'data-glass-lit')).toBe('true')
    expect(attr(c2, '[data-storybook-open]', 'data-storybook-open')).toBe('true')
    expect(c2.querySelectorAll('[data-gold-glyphs]').length).toBeGreaterThan(0)
    expect(c2.querySelector('[data-page-birds]')).toBeNull()
    cleanup()
    expect(env({ completed: ALL, level: 3 }).querySelector('[data-page-birds]')).toHaveAttribute('data-page-birds', '6')
  })

  it('keeps animated elements within 60 (full) and 20 (lite), and none under Still scene', () => {
    expect(animated(env({ completed: ALL, level: 3 }))).toBeLessThanOrEqual(60)
    cleanup()
    expect(animated(env({ completed: ALL, level: 3, detail: 'lite' }))).toBeLessThanOrEqual(20)
    cleanup()
    expect(animated(env({ completed: ALL, level: 3, still: true }))).toBe(0)
  })

  it('a curiosity reacts each time it is touched, the statue included', () => {
    const { container, rerender } = render(<AthenaeumEnvironment {...base} poke={{ id: 'globe', n: 1 }} />)
    expect(container.querySelector('[data-curiosities] [data-poked="true"]')).not.toBeNull()
    rerender(<AthenaeumEnvironment {...base} poke={{ id: 'statue', n: 2 }} />)
    expect(container.querySelectorAll('[data-curiosities] [data-poked="true"]').length).toBeGreaterThanOrEqual(1)
  })

  it('shows the three activity books, each on its pedestal, with its name always visible', () => {
    const c = env()
    expect(c.querySelectorAll('[data-ath-book]')).toHaveLength(3)
    expect(c.querySelectorAll('[data-pedestal]')).toHaveLength(3)
    expect([...c.querySelectorAll('[data-book-plaque]')].map((p) => p.textContent)).toEqual(['The Letter Hunt', 'Words Come Alive', 'The Broken Storybook'])
    // The books and plaques are pictures: the shell's book buttons carry the names.
    expect(c.querySelector('[data-activity-books]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('a finished book shows a tick on its plaque (a shape, not colour)', () => {
    const c = env({ completed: new Set(['words-come-alive']), level: 1 })
    expect(c.querySelector('[data-ath-book="words-come-alive"]')).toHaveAttribute('data-done', 'true')
    expect(c.querySelector('[data-book-plaque="words-come-alive"] svg')).not.toBeNull()
    expect(c.querySelector('[data-book-plaque="letter-hunt"] svg')).toBeNull()
  })

  it.each(['letter-hunt', 'words-come-alive', 'broken-storybook'])('opening %s shows its own room only', (id) => {
    const c = env({ focusId: id })
    expect(c.querySelectorAll('[data-activity-location]')).toHaveLength(1)
    expect(c.querySelector(`[data-location="${id}"]`)).toHaveAttribute('aria-hidden', 'true')
  })
})
