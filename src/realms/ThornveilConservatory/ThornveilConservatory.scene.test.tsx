import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { RealmRoute } from '@core/routing/RealmRoute'
import { TEST_STAGES, setPageHidden, trackListeners } from '@core/realm/testKit'
import { renderRealm } from '@ui/RealmShell/__fixtures__/renderRealm'

import { MOONFLOWER_SETS } from './challenges/GrowTheMoonflower/content'
import { keeperSession } from './characters/keeperSession'
import { GREETING } from './content/lines'
import { thornveilConservatorySpec } from './thornveilConservatorySpec'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

vi.setConfig({ testTimeout: 30_000 })

const REALM = 'thornveil-conservatory'
const IDS = ['grow-the-moonflower', 'perfect-habitat', 'shadow-experiment'] as const
const ALL_SETS = [...MOONFLOWER_SETS[1], ...MOONFLOWER_SETS[2], ...MOONFLOWER_SETS[3]]

await Promise.all([
  import('./scene'),
  import('./challenges/GrowTheMoonflower/GrowTheMoonflower'),
  import('./challenges/PerfectHabitat/PerfectHabitat'),
  import('./challenges/ShadowExperiment/ShadowExperiment'),
])

beforeEach(() => {
  vi.useFakeTimers()
  useProgressStore.getState().resetProgress()
  keeperSession.resetForTests()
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
const env = () => document.querySelector('[data-thornveil-env]')

/** Renders the realm in its shell and skips the entrance with a key, as a child may. */
async function enter(options?: Parameters<typeof renderRealm>[1]) {
  const view = renderRealm(thornveilConservatorySpec, options)
  fireEvent.keyDown(window, { key: 'Enter' })
  await flush()
  return view
}

async function openActivity(id: string) {
  fireEvent.click(tray(id))
  for (let i = 0; i < 20 && !document.querySelector('[data-activity-view]'); i++) await flush(10)
}

/** Plays Grow the Moonflower from the Ancient Seed Vault, choosing what each picked set needs. */
async function playMoonflower() {
  await openActivity('grow-the-moonflower')
  for (let round = 0; round < 4; round++) {
    const view = document.querySelector<HTMLElement>('[data-activity-view="grow-the-moonflower"]')
    const set = ALL_SETS.find((s) => s.id === view?.dataset.set)
    if (!view || !set) throw new Error(`round ${String(round)}: no set on screen`)
    const kind = view.dataset.roundKind
    if (kind === 'soil') click('[data-choice="rich-soil"]')
    else if (kind === 'water') click('[data-choice="cup"]')
    else if (kind === 'care') click(`[data-choice="care-${set.missing}"]`)
    else
      for (let k = 0; k < 6; k++) {
        const step = Number(document.querySelector('[data-mirror-step]')?.getAttribute('data-mirror-step'))
        if (step === set.mirrorTarget) break
        click(step < set.mirrorTarget ? '[data-turn="right"]' : '[data-turn="left"]')
      }
    await settle()
  }
  await settle()
}

/**
 * Lets a chain of timers run: the grow delay, then the celebration. Separate act() windows let
 * React run the effects that schedule each next timer.
 */
async function settle() {
  for (let i = 0; i < 4; i++) await flush(600)
}

describe('The Thornveil Conservatory in its shell', () => {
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
    expect(screen.getByRole('heading', { level: 1, name: 'The Thornveil Conservatory' })).toBeInTheDocument()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Back to the Atlas' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
    expect(lanterns()).toBe('No lanterns are lit.')
  })

  it('builds the three destinations into the garden, each with its own named hotspot', async () => {
    await enter()
    for (const id of IDS) {
      expect(document.querySelector(`[data-destination="${id}"]`), id).not.toBeNull()
      expect(document.querySelector(`[data-hotspot="${id}"]`)?.tagName).toBe('BUTTON')
    }
    expect(screen.getByRole('button', { name: /Grow the Moonflower: the Ancient Seed Vault/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /The Perfect Habitat: the Whispering Pond/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /The Shadow Experiment: the Curious Plant Laboratory/ })).toBeInTheDocument()
    expect(document.querySelector('[data-thornveil-conservatory]')).not.toBeNull()
  })

  it('the keeper greets a first visit with the approved line, and her button repeats it', async () => {
    await enter()
    expect(document.querySelector('[data-live-announcer]')).toHaveTextContent(`Madame Wisteria Thorne: ${GREETING}`)
    expect(document.querySelector('[data-character="wisteria-thorne"]')).toHaveAttribute('aria-hidden', 'true')
    expect(document.querySelector('[data-part="fennel"]')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Madame Wisteria Thorne. Hear it again' }))
    await flush()
    expect(document.querySelector('[data-speech-bubble], [data-bubble]')?.textContent ?? document.querySelector('[data-live-announcer]')?.textContent).toContain(GREETING)
  })

  it('the curiosities are buttons that react', async () => {
    await enter()
    for (const c of thornveilConservatorySpec.discoverables) expect(screen.getByRole('button', { name: c.label })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Fountain' }))
    await flush()
    expect(document.querySelector('[data-curiosity-caption]')).toHaveTextContent('Whoosh! The fountain splashes up high and sparkles.')
  })

  it.each(IDS)('%s opens its own activity from its destination, records the discovery, and Escape brings focus back', async (id) => {
    await enter()
    tray(id).focus()
    await openActivity(id)
    expect(document.querySelector(`[data-activity-view="${id}"]`)).not.toBeNull()
    expect(document.querySelector('[data-activity-view]')?.hasAttribute('data-stand-in')).toBe(false)
    expect(useProgressStore.getState().activity[REALM].discovered).toContain(id)
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush()
    expect(document.querySelector('[data-activity-view]')).toBeNull()
    expect(tray(id)).toHaveFocus()
  })

  it.each(IDS)('opening %s from the garden hotspot works too', async (id) => {
    await enter()
    click(`[data-hotspot="${id}"]`)
    for (let i = 0; i < 20 && !document.querySelector('[data-activity-view]'); i++) await flush(10)
    expect(document.querySelector(`[data-activity-view="${id}"]`)).not.toBeNull()
  })
})

describe('progress drives the garden (REQ-R05-05)', () => {
  it('level 0 is dormant', async () => {
    await enter()
    expect(env()).toHaveAttribute('data-level', '0')
    expect(document.querySelector('[data-vault-awake]')).toHaveAttribute('data-vault-awake', 'false')
    expect(document.querySelector('[data-pond-alive]')).toHaveAttribute('data-pond-alive', 'false')
    expect(document.querySelector('[data-lab-lit]')).toHaveAttribute('data-lab-lit', 'false')
    expect(document.querySelector('[data-moonflower]')).toBeNull()
  })

  it('playing Grow the Moonflower records it once, saves each round, lights a lantern and wakes the vault', async () => {
    const complete = vi.spyOn(useProgressStore.getState(), 'completeChallenge')
    await enter()
    await playMoonflower()
    expect(complete).toHaveBeenCalledTimes(1)
    expect(complete).toHaveBeenCalledWith(REALM, 'grow-the-moonflower')
    expect(useProgressStore.getState().realms[REALM].challengesCompleted).toEqual(['grow-the-moonflower'])
    expect(lanterns()).toBe('One lantern is lit.')
    expect(document.querySelector('[data-vault-awake]')).toHaveAttribute('data-vault-awake', 'true')
    expect(document.querySelector('[data-moonflower]')).toHaveAttribute('data-moonflower', 'bud')
    expect(document.querySelector('[data-part="hat-bud"]')).toHaveAttribute('data-bright', 'true')
  })

  it('leaving part-way keeps the finished rounds, and coming back resumes at the next round', async () => {
    await enter()
    await openActivity('grow-the-moonflower')
    click('[data-choice="rich-soil"]')
    await settle()
    expect(useProgressStore.getState().activity[REALM].rounds['grow-the-moonflower']).toBe(1)
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush()
    await openActivity('grow-the-moonflower')
    expect(document.querySelector('[data-activity-view]')).toHaveAttribute('data-round-kind', 'water')
  })

  it('each completed activity changes its own destination; level 3 is fully restored', async () => {
    await enter({ level: 3 })
    expect(env()).toHaveAttribute('data-level', '3')
    expect(document.querySelector('[data-pond-creatures]')).not.toBeNull()
    expect(document.querySelector('[data-nesting-bird]')).not.toBeNull()
    expect(document.querySelector('[data-lab-shadow]')).not.toBeNull()
    expect(document.querySelector('[data-pond-fireflies]')).not.toBeNull()
    expect(document.querySelector('[data-moonflower]')).toHaveAttribute('data-moonflower', 'bloomed')
    expect(document.querySelector('[data-thornveil-conservatory]')).toHaveAttribute('data-awake', 'true')
    expect(screen.getByRole('button', { name: 'Watch the finale again' })).toBeInTheDocument()
  })
})

describe('the moonflower finale (design §5.4)', () => {
  it('the second activity wakes the garden once: the finale plays, the keeper looks up, and it ends bloomed', async () => {
    useProgressStore.getState().completeChallenge(REALM, 'perfect-habitat')
    await enter()
    await playMoonflower()
    expect(document.querySelectorAll('[data-thornveil-finale]')).toHaveLength(1)
    expect(document.querySelector('[data-thornveil-finale]')).toHaveAttribute('data-thornveil-finale', 'moving')
    expect(document.querySelectorAll('[data-finale-butterfly]')).toHaveLength(12)
    await flush(1100)
    expect(document.querySelector('[data-finale-caption]')).toHaveTextContent('The moonflower is blooming.')
    await flush(4000)
    expect(document.querySelector('[data-finale-caption]')).toHaveTextContent('Thank you, little scientist!')
    await flush(1000)
    expect(document.querySelector('[data-character="wisteria-thorne"]')).toHaveAttribute('data-look-up', 'true')
    // FinaleLayer ends it at its 8 s cap; wait in steps so each next timer is scheduled.
    for (let i = 0; i < 20 && document.querySelector('[data-thornveil-finale]'); i++) await flush(500)
    expect(document.querySelector('[data-thornveil-finale]')).toBeNull()
    expect(document.querySelector('[data-character="wisteria-thorne"]')).toHaveAttribute('data-look-up', 'false')
    expect(useProgressStore.getState().activity[REALM].finaleSeen).toBe(true)
    expect(document.querySelector('[data-moonflower]')).toHaveAttribute('data-moonflower', 'bloomed')
    expect(screen.getByRole('button', { name: 'Watch the finale again' })).toBeInTheDocument()
  })

  it('under Still scene the finale shows its end state with no butterflies', async () => {
    useProgressStore.getState().completeChallenge(REALM, 'perfect-habitat')
    useProgressStore.getState().completeChallenge(REALM, 'shadow-experiment')
    useProgressStore.getState().markFinaleSeen(REALM)
    await enter({ still: true })
    fireEvent.click(screen.getByRole('button', { name: 'Watch the finale again' }))
    await flush()
    expect(document.querySelector('[data-thornveil-finale]')).toHaveAttribute('data-thornveil-finale', 'still')
    expect(document.querySelectorAll('[data-finale-butterfly]')).toHaveLength(0)
    expect(document.querySelector('[data-character="wisteria-thorne"]')).toHaveAttribute('data-look-up', 'true')
  })
})

describe('the entrance reveals the real garden', () => {
  it('the garden is mounted under the gate from the start, hidden by the veil, with no separate backdrop', async () => {
    renderRealm(thornveilConservatorySpec)
    await flush()
    expect(document.querySelector('[data-thornveil-entry]')).toHaveAttribute('data-thornveil-entry', 'full')
    expect(env()).not.toBeNull()
    expect(document.querySelector('[data-thornveil-veil]')).not.toBeNull()
    expect(document.querySelector('[data-thornveil-kingdom]')).toBeNull()
    // The garden is inert behind the entry: its buttons cannot be reached until the entry ends.
    expect(document.querySelector('[data-play-plane]')).toHaveAttribute('inert')
  })
})

describe('motion and layout', () => {
  it.each(TEST_STAGES.map((s) => [s.name, s] as const))('lays out at the %s stage, with the AudioControls corner free', async (_n, stage) => {
    await enter({ stage })
    expect(document.querySelectorAll('[data-hotspot]').length).toBe(3 + 1 + thornveilConservatorySpec.discoverables.length)
    expect(document.querySelector('[data-tray]')?.closest('[class*="right-[84px]"]')).not.toBeNull()
  })

  it('Still scene and lite keep every control and run no loops, even fully restored', async () => {
    await enter({ still: true, lite: true, level: 3 })
    const stage = document.querySelector('[data-realm-stage]')
    expect(stage).toHaveAttribute('data-still', 'true')
    expect(stage?.innerHTML).not.toMatch(/animate-/)
    expect(document.querySelector('[data-fog]')).toBeNull()
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
  })

  it('full detail runs the garden loops; lite keeps fewer butterflies and no fog', async () => {
    await enter()
    expect(document.querySelector('[data-fog]')).not.toBeNull()
    expect(document.querySelector('[data-butterflies]')).toHaveAttribute('data-butterflies', '3')
    cleanup()
    await enter({ lite: true })
    expect(document.querySelector('[data-fog]')).toBeNull()
    expect(document.querySelector('[data-butterflies]')).toHaveAttribute('data-butterflies', '1')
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
    expect(vi.getTimerCount()).toBe(before)
  })
})
