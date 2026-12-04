import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { RealmRoute } from '@core/routing/RealmRoute'
import { TEST_STAGES, setPageHidden, trackListeners } from '@core/realm/testKit'
import { renderRealm } from '@ui/RealmShell/__fixtures__/renderRealm'

import { FEELING_SCENES } from './challenges/WhatAreTheyFeeling/content'
import { hearthArrival } from './components/arrival'
import { GREETING } from './content/lines'
import { hollowHearthSpec } from './hollowHearthSpec'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

vi.setConfig({ testTimeout: 30_000 })

const REALM = 'hollow-hearth'
const IDS = ['what-are-they-feeling', 'walk-in-their-shoes', 'kindness-choice'] as const
const ALL_SCENES = [...FEELING_SCENES[1], ...FEELING_SCENES[2], ...FEELING_SCENES[3]]

await Promise.all([
  import('./scene'),
  import('./challenges/WhatAreTheyFeeling/WhatAreTheyFeeling'),
  import('./challenges/WalkInTheirShoes/WalkInTheirShoes'),
  import('./challenges/KindnessChoice/KindnessChoice'),
])

beforeEach(() => {
  vi.useFakeTimers()
  useProgressStore.getState().resetProgress()
  hearthArrival.resetForTests()
  setPageHidden(false)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}
const tray = (id: string) => {
  const el = document.querySelector<HTMLButtonElement>(`[data-tray="${id}"]`)
  if (!el) throw new Error(`no tray ${id}`)
  return el
}
const click = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector)
  if (!el) throw new Error(`nothing matches ${selector}`)
  fireEvent.click(el)
}
const lanterns = () => document.querySelector('[data-lanterns] .sr-only')?.textContent
const env = () => document.querySelector('[data-hh-env]')

/** Renders the realm in its shell and skips The Awakening Lanterns with Escape. */
async function enter(options?: Parameters<typeof renderRealm>[1]) {
  const view = renderRealm(hollowHearthSpec, options)
  await flush(20)
  fireEvent.keyDown(window, { key: 'Escape' })
  await flush(450)
  return view
}

async function openActivity(id: string) {
  fireEvent.click(tray(id))
  for (let i = 0; i < 20 && !document.querySelector('[data-activity-view]'); i++) await flush(10)
}

/** Plays What Are They Feeling?, choosing a feeling each moment supports. */
async function playFeelings() {
  await openActivity('what-are-they-feeling')
  for (let round = 0; round < 4; round++) {
    const view = document.querySelector<HTMLElement>('[data-activity-view="what-are-they-feeling"]')
    const scene = ALL_SCENES.find((s) => s.id === view?.dataset.scene)
    if (!scene) throw new Error(`round ${String(round)}: no scene on screen`)
    const feeling = scene.tokens.find((t) => scene.plausible[t] !== undefined) ?? scene.tokens[0]
    click(`[data-token="${feeling}"]`)
    await flush()
    click('[data-another="no"]')
    for (let i = 0; i < 4; i++) await flush(600)
  }
  for (let i = 0; i < 4; i++) await flush(600)
}

describe('The Hollow Hearth in its shell', () => {
  it('opens from the realm route, with one h1, Back, three activities and the lanterns', async () => {
    render(
      <MemoryRouter initialEntries={[`/realm/${REALM}`]}>
        <Routes>
          <Route path="/realm/:realmId" element={<RealmRoute />} />
          <Route path="/atlas" element={<p>Atlas page</p>} />
        </Routes>
      </MemoryRouter>,
    )
    for (let i = 0; i < 20 && !document.querySelector(`[data-realm="${REALM}"]`); i++) await flush(10)
    expect(document.querySelector('[data-realm-placeholder]')).toBeNull()
    expect(screen.getByRole('heading', { level: 1, name: 'The Hollow Hearth' })).toBeInTheDocument()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Back to the Atlas' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
    expect(lanterns()).toBe('No lanterns are lit.')
  })

  it('the village street has the mansion on its hill, the square and the three named hotspots', async () => {
    await enter()
    expect(document.querySelector('[data-hh-hub-mansion]')).not.toBeNull()
    expect(document.querySelector('[data-hh-square]')).not.toBeNull()
    expect(document.querySelector('[data-hh-street]')).not.toBeNull()
    for (const id of IDS) expect(document.querySelector(`[data-hotspot="${id}"]`)?.tagName).toBe('BUTTON')
    expect(screen.getByRole('button', { name: /What Are They Feeling\? A villager at the square/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Walk in Their Shoes: two houses and their path/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /The Kindness Choice: the lamp post and notice board/ })).toBeInTheDocument()
  })

  it('Tobias greets a first visit with the approved line, after the entrance', async () => {
    await enter()
    expect(document.querySelector('[data-live-announcer]')).toHaveTextContent(`Tobias: ${GREETING}`)
    expect(document.querySelector('[data-character="tobias"]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('the curiosities are buttons that react', async () => {
    await enter()
    for (const c of hollowHearthSpec.discoverables) expect(screen.getByRole('button', { name: c.label })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Window with a cat' }))
    await flush()
    expect(document.querySelector('[data-curiosity-caption]')).toHaveTextContent('The cat stretches in the warm light and purrs.')
    expect(document.querySelector('[data-curiosity="cat"]')).toHaveAttribute('data-touched', 'true')
  })

  it.each(IDS)('%s opens its own activity, records the discovery, and Escape brings focus back', async (id) => {
    await enter()
    tray(id).focus()
    await openActivity(id)
    expect(document.querySelector(`[data-activity-view="${id}"]`)).not.toBeNull()
    expect(useProgressStore.getState().activity[REALM].discovered).toContain(id)
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush()
    expect(document.querySelector('[data-activity-view]')).toBeNull()
    expect(tray(id)).toHaveFocus()
  })
})

describe('progress drives the village (REQ-R05-05)', () => {
  it('level 0: only a few windows lit, the fountain dry, the bakery dark', async () => {
    await enter()
    expect(env()).toHaveAttribute('data-level', '0')
    expect(document.querySelector('[data-hh-bakery]')).toHaveAttribute('data-lit', 'false')
    expect(document.querySelector('[data-hh-fountain]')).toHaveAttribute('data-hh-fountain', 'dry')
    expect(document.querySelector('[data-hh-square-houses]')).toHaveAttribute('data-lit', 'false')
    expect(document.querySelectorAll('[data-hh-near-window="lit"]')).toHaveLength(3)
  })

  it('playing What Are They Feeling? records it once, lights a lantern and opens the bakery', async () => {
    const complete = vi.spyOn(useProgressStore.getState(), 'completeChallenge')
    await enter()
    await playFeelings()
    expect(complete).toHaveBeenCalledTimes(1)
    expect(complete).toHaveBeenCalledWith(REALM, 'what-are-they-feeling')
    expect(lanterns()).toBe('One lantern is lit.')
    expect(document.querySelector('[data-hh-bakery]')).toHaveAttribute('data-lit', 'true')
    expect(document.querySelector('[data-hh-mabel-wave]')).not.toBeNull()
  })

  it('each completed activity changes its own place; level 3 is fully restored', async () => {
    await enter({ level: 3 })
    expect(env()).toHaveAttribute('data-level', '3')
    expect(document.querySelector('[data-hh-bench-friends]')).not.toBeNull()
    expect(document.querySelector('[data-hh-fountain]')).toHaveAttribute('data-hh-fountain', 'flowing')
    expect(document.querySelector('[data-hh-lantern-string]')).not.toBeNull()
    expect(document.querySelector('[data-hh-hub-mansion]')).toHaveAttribute('data-lit', 'true')
    expect(document.querySelector('[data-hh-rising-lanterns]')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Watch the finale again' })).toBeInTheDocument()
  })

  it('a returning child’s saved restoration is preserved under the arrival wash', async () => {
    renderRealm(hollowHearthSpec, { level: 2 })
    await flush(20)
    expect(document.querySelector('[data-hh-arrival]')).toHaveAttribute('data-hh-arrival', 'covered')
    expect(env()).toHaveAttribute('data-level', '2')
    expect(document.querySelector('[data-hh-bakery]')).toHaveAttribute('data-lit', 'true')
  })
})

describe('the village finale (design §5.6)', () => {
  it('the second activity wakes the village once: the finale plays and ends awake', async () => {
    useProgressStore.getState().completeChallenge(REALM, 'kindness-choice')
    await enter()
    await playFeelings()
    expect(document.querySelectorAll('[data-hh-finale]')).toHaveLength(1)
    await flush(1100)
    expect(document.querySelector('[data-finale-caption]')).toHaveTextContent('The village is talking again.')
    await flush(4000)
    expect(document.querySelector('[data-finale-caption]')).toHaveTextContent('Thank you, little friend!')
    for (let i = 0; i < 20 && document.querySelector('[data-hh-finale]'); i++) await flush(500)
    expect(document.querySelector('[data-hh-finale]')).toBeNull()
    expect(useProgressStore.getState().activity[REALM].finaleSeen).toBe(true)
    expect(document.querySelector('[data-hh-hub-mansion]')).toHaveAttribute('data-lit', 'true')
  })

  it('under Still scene the finale shows its end state', async () => {
    await enter({ still: true, level: 3 })
    fireEvent.click(screen.getByRole('button', { name: 'Watch the finale again' }))
    await flush()
    expect(document.querySelector('[data-hh-finale]')).toHaveAttribute('data-hh-finale', 'still')
  })
})

describe('motion and layout', () => {
  it.each(TEST_STAGES.map((s) => [s.name, s] as const))('lays out at the %s stage, with every hotspot present', async (_n, stage) => {
    await enter({ stage })
    expect(document.querySelectorAll('[data-hotspot]').length).toBe(3 + 1 + hollowHearthSpec.discoverables.length)
  })

  it('Still scene and lite keep every control and run no loops, even fully restored', async () => {
    await enter({ still: true, lite: true, level: 3 })
    const stage = document.querySelector('[data-realm-stage]')
    expect(stage).toHaveAttribute('data-still', 'true')
    expect(document.querySelector('[data-hh-env]')?.innerHTML).not.toMatch(/animate-/)
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
  })

  it('full detail runs the village loops; lite keeps one walker and no chimney smoke', async () => {
    await enter()
    expect(document.querySelector('[data-hh-walkers]')).toHaveAttribute('data-hh-walkers', '3')
    expect(document.querySelector('[data-hh-far-houses] .animate-steam-rise')).not.toBeNull()
    cleanup()
    await enter({ lite: true })
    expect(document.querySelector('[data-hh-walkers]')).toHaveAttribute('data-hh-walkers', '1')
    expect(document.querySelector('[data-hh-far-houses] .animate-steam-rise')).toBeNull()
  })

  it('mounting and unmounting 10 times leaves no listeners or timers behind', async () => {
    const before = vi.getTimerCount()
    const listeners = trackListeners()
    try {
      for (let i = 0; i < 10; i++) {
        const view = await enter()
        view.unmount()
      }
      expect(listeners.net()).toBe(0)
    } finally {
      listeners.restore()
    }
    await flush(2000)
    expect(vi.getTimerCount()).toBe(before)
  })
})
