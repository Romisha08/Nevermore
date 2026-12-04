import { act, cleanup, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress'

import { renderAtlas, setWindow, settle } from './atlasSceneTestKit'
import { resetWelcomeForTests } from './atlasUiStore'
import { computeStageLayout } from './camera'
import { KINGDOM_LETTERING } from './components'
import { resetDetailForTests } from './detailLevel'

vi.mock('howler', async () => ({ Howl: (await import('./atlasSceneTestKit')).FakeHowl, Howler: { volume: () => 1, mute: () => undefined } }))
vi.mock('framer-motion', async () => (await import('./atlasSceneTestKit')).framerStub())

const { AtlasScene } = await import('./AtlasScene')

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  resetWelcomeForTests()
  resetDetailForTests()
  act(() => {
    useProgressStore.getState().resetProgress()
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const dock = () => document.querySelector('[data-atlas-dock]') as HTMLElement
const labels = () => [...document.querySelectorAll('[data-label]')]

describe('desktop and laptop layout (task E6)', () => {
  it.each([
    [1280, 720],
    [1920, 1080],
    [2560, 1440],
    [3440, 1440],
  ])('at %i × %i: dock left, the map as tall as the window, no map tools, all six labels', async (w, h) => {
    setWindow(w, h)
    renderAtlas(AtlasScene)
    await settle()
    expect(dock()).toHaveAttribute('data-dock-position', 'left')
    const l = computeStageLayout(w, h)
    expect(l.map.height).toBeCloseTo(h, 0)
    expect(l.hitDiameter).toBeGreaterThanOrEqual(117)
    expect(screen.queryByRole('button', { name: 'Zoom in' })).toBeNull()
    expect(labels()).toHaveLength(6)
    expect(labels().some((el) => el.classList.contains('sr-only'))).toBe(false)
    // The title heads the dock column, and Morrow is composed in the dock.
    expect(document.querySelector('[data-atlas-title="dock"]')).not.toBeNull()
    expect(dock().querySelector('[data-morrow]')).not.toBeNull()
    expect(document.querySelector('[data-frame="compass"]')).not.toBeNull()
  })

  it('steps the label and text size up at 1920 px wide', async () => {
    setWindow(1919, 1080)
    const narrow = renderAtlas(AtlasScene)
    await settle()
    // The first label is the Whispering Wilds, whose lettering is scaled up for readability.
    const k = KINGDOM_LETTERING['whispering-wilds'].scale
    expect((labels()[0] as HTMLElement).style.fontSize).toBe(`${Math.round(16 * k)}px`)
    narrow.unmount()
    setWindow(1920, 1080)
    renderAtlas(AtlasScene)
    await settle()
    expect((labels()[0] as HTMLElement).style.fontSize).toBe(`${Math.round(18 * k)}px`)
  })

  it('at 960 × 540 (200% zoom on 1080p): the zoom tools appear, and labels follow the 0.26 threshold', async () => {
    setWindow(960, 540)
    renderAtlas(AtlasScene)
    await settle()
    const l = computeStageLayout(960, 540)
    // As built, the archipelago fit gives 0.281 here (design table: 0.257), so all labels fit and show.
    expect(l.scale).toBeGreaterThanOrEqual(0.26)
    expect(labels().some((el) => el.classList.contains('sr-only'))).toBe(false)
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeInTheDocument()
  })

  it('below the label threshold (800 × 450), only the selected kingdom shows its label', async () => {
    setWindow(800, 450)
    renderAtlas(AtlasScene)
    await settle()
    expect(computeStageLayout(800, 450).scale).toBeLessThan(0.26)
    expect(labels().every((el) => el.classList.contains('sr-only'))).toBe(true)
  })

  it('at 390 × 844 keeps the phone layout: dock below, tools, hidden heading, no compass', async () => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    expect(dock()).toHaveAttribute('data-dock-position', 'bottom')
    expect(screen.getByRole('button', { name: 'Kingdoms' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('sr-only')
    expect(document.querySelector('[data-frame="compass"]')).toBeNull()
  })

  it('does not re-render the scene while a window edge is dragged within one layout', async () => {
    setWindow(1300, 760)
    renderAtlas(AtlasScene)
    await settle()
    const label = labels()[0]
    for (let w = 1310; w < 1900; w += 30) {
      act(() => {
        setWindow(w, 760)
        window.dispatchEvent(new Event('resize'))
      })
    }
    // The same element survived: no remount, and the layout key never changed.
    expect(labels()[0]).toBe(label)
    expect(dock()).toHaveAttribute('data-dock-position', 'left')
  })
})
