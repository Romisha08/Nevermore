import { act, cleanup, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { NON_TEXT_MIN, contrastRatio, interactiveOutline } from '@core/realm/contrast'
import { useProgressStore } from '@core/progress/progressStore'
import { COLOR_NIGHT_SURFACE } from '@core/tokens'
import { renderRealm } from '@ui/RealmShell/__fixtures__/renderRealm'

import { whisperingWildsConfig } from './realm.config'
import { WILDS_ACTIVITIES, whisperingWildsSpec } from './whisperingWildsSpec'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

await Promise.all([
  import('./challenges/LostForestPaths/LostForestPaths'),
  import('./challenges/FireflySequence/FireflySequence'),
  import('./challenges/AncientTreeRiddles/AncientTreeRiddles'),
])

beforeEach(() => {
  vi.useFakeTimers()
  useProgressStore.getState().resetProgress()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

/** 44 px both ways: a fixed or minimum touch-size class for height and width. */
const touchSized = (el: Element) => /(min-)?h-touch-(min|comfortable)/.test(el.className) && /(min-)?w-touch-(min|comfortable)/.test(el.className)

function checkButtons() {
  const buttons = [...document.querySelectorAll('button')]
  expect(buttons.length).toBeGreaterThan(0)
  for (const b of buttons) {
    const name = b.getAttribute('aria-label') ?? b.textContent ?? ''
    expect(name.trim().length, b.outerHTML.slice(0, 100)).toBeGreaterThan(0)
    expect(touchSized(b), b.outerHTML.slice(0, 140)).toBe(true)
  }
}

describe('Whispering Wilds accessibility (REQ-R08)', () => {
  it('every control on the realm view is named and at least 44 × 44 px', async () => {
    renderRealm(whisperingWildsSpec)
    fireEvent.keyDown(window, { key: 'Enter' })
    await flush()
    checkButtons()
  })

  it.each(WILDS_ACTIVITIES.map((a) => [a.id]))('every control inside %s is named and at least 44 × 44 px', async (id) => {
    renderRealm(whisperingWildsSpec)
    fireEvent.keyDown(window, { key: 'Enter' })
    await flush()
    fireEvent.click(document.querySelector(`[data-tray="${id}"]`) as HTMLElement)
    for (let i = 0; i < 20 && !document.querySelector('[data-activity-view]'); i++) await flush(10)
    expect(document.querySelector(`[data-activity-view="${id}"]`)).not.toBeNull()
    checkButtons()
  })

  it('the focus order starts with Back, then the tray, then the scene', async () => {
    renderRealm(whisperingWildsSpec)
    fireEvent.keyDown(window, { key: 'Enter' })
    await flush()
    const order = [...document.querySelectorAll('button')].map((b) => (b.dataset.backToAtlas !== undefined ? 'back' : b.dataset.tray ? 'tray' : b.dataset.hotspot ? 'scene' : 'other'))
    expect(order[0]).toBe('back')
    expect(order.indexOf('tray')).toBeLessThan(order.indexOf('scene'))
  })

  it('outlines and focus rings in the Wilds reach 3:1', () => {
    const outline = interactiveOutline(whisperingWildsConfig.colorPalette)
    expect(contrastRatio(outline, whisperingWildsConfig.colorPalette.surface)).toBeGreaterThanOrEqual(NON_TEXT_MIN)
    expect(contrastRatio(outline, COLOR_NIGHT_SURFACE)).toBeGreaterThanOrEqual(NON_TEXT_MIN)
  })
})
