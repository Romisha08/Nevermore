import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { RealmRoute } from '@core/routing/RealmRoute'
import { TEST_STAGES, setPageHidden, trackListeners } from '@core/realm/testKit'
import { renderRealm } from '@ui/RealmShell/__fixtures__/renderRealm'

import { ALCHEMY_REQUESTS } from './challenges/ColourAlchemy/content'
import { RECIPES } from './challenges/ColourAlchemy/rules'
import { draftMemory } from './challenges/PeculiarCreature/draftMemory'
import { atelierSession } from './characters/atelierSession'
import { ALCHEMY_LINES, CREATURE_LINES, GREETING, INVENTION_LINES } from './content/lines'
import { peculiarAtelierSpec } from './peculiarAtelierSpec'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

vi.setConfig({ testTimeout: 40_000 })

const REALM = 'peculiar-atelier'
const IDS = ['impossible-invention', 'peculiar-creature', 'colour-alchemy'] as const
const ALL_REQUESTS = [...ALCHEMY_REQUESTS[1], ...ALCHEMY_REQUESTS[2], ...ALCHEMY_REQUESTS[3]]

await Promise.all([
  import('./scene'),
  import('./challenges/ImpossibleInvention/ImpossibleInvention'),
  import('./challenges/PeculiarCreature/PeculiarCreature'),
  import('./challenges/ColourAlchemy/ColourAlchemy'),
])

beforeEach(() => {
  vi.useFakeTimers()
  useProgressStore.getState().resetProgress()
  atelierSession.resetForTests()
  draftMemory.resetForTests()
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
/** Lets a chain of timers run; separate act() windows let effects schedule each next timer. */
async function settle(times = 4) {
  for (let i = 0; i < times; i++) await flush(600)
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
const view = () => document.querySelector<HTMLElement>('[data-activity-view]')
const lanterns = () => document.querySelector('[data-lanterns] .sr-only')?.textContent
const env = () => document.querySelector('[data-atelier-env]')

/** Renders the realm in its shell and skips the entrance with a key, as a child may. */
async function enter(options?: Parameters<typeof renderRealm>[1]) {
  const v = renderRealm(peculiarAtelierSpec, options)
  await flush(20)
  fireEvent.keyDown(window, { key: 'Enter' })
  await flush()
  return v
}

async function openActivity(id: string) {
  fireEvent.click(tray(id))
  for (let i = 0; i < 20 && !view(); i++) await flush(10)
}

/** Builds four inventions: a base, four parts on four snap points, the lever, then "next". */
async function playInvention(settleAfter = true) {
  await openActivity('impossible-invention')
  for (let round = 0; round < 4; round++) {
    click('[data-base-choice="barrel"]')
    const parts = ['wings', 'spring', 'crystal', 'carrier'] as const
    const snaps = ['top', 'bottom', 'left', 'right'] as const
    parts.forEach((p, k) => {
      click(`[data-part-choice="${p}"]`)
      click(`[data-snap="${snaps[k] ?? 'front'}"]`)
    })
    click('[data-lever]')
    await flush(3100)
    await flush()
    click('[data-next]')
    if (round < 3 || settleAfter) await settle()
    else await flush(1000)
  }
  if (settleAfter) await settle()
}

/** Designs one creature over four rounds, wakes it and sends it to the workshop. */
async function playCreature() {
  await openActivity('peculiar-creature')
  for (let round = 0; round < 3; round++) {
    for (const carousel of document.querySelectorAll('[data-carousel]')) {
      const first = carousel.querySelector<HTMLButtonElement>('[data-option]')
      if (first) fireEvent.click(first)
    }
    click('[data-creature-next]')
    await settle()
  }
  click('[data-carousel="name"] [data-option]')
  click('[data-creature-next]')
  await flush()
  click('[data-send-off]')
  await settle()
  await settle()
}

/** Mixes each requested colour from its recipe and paints the requested part. */
async function playAlchemy() {
  await openActivity('colour-alchemy')
  for (let round = 0; round < 4; round++) {
    const request = ALL_REQUESTS.find((r) => r.id === view()?.dataset.request)
    if (!request) throw new Error(`round ${String(round)}: no request on screen`)
    const recipe = request.colour ? (RECIPES[request.colour] ?? []) : (['red', 'yellow'] as const)
    for (const [k, b] of recipe.entries()) {
      click(`[data-bottle="${b}"]`)
      if (k > 0) await flush(2100)
    }
    click(`[data-paint="${request.part ?? 'balloon'}"]`)
    await settle()
  }
  await settle()
}

describe('The Peculiar Atelier in its shell', () => {
  it('opens from the realm route: the real workshop, one h1, Back, three activities and the lanterns', async () => {
    render(
      <MemoryRouter initialEntries={[`/realm/${REALM}`]}>
        <Routes>
          <Route path="/realm/:realmId" element={<RealmRoute />} />
          <Route path="/atlas" element={<p>Atlas page</p>} />
        </Routes>
      </MemoryRouter>,
    )
    for (let i = 0; i < 30 && !document.querySelector(`[data-realm="${REALM}"]`); i++) await flush(10)
    expect(document.querySelector('[data-realm-placeholder]')).toBeNull()
    expect(screen.getByRole('heading', { level: 1, name: 'The Peculiar Atelier' })).toBeInTheDocument()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Back to the Atlas' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
    expect(lanterns()).toBe('No lanterns are lit.')
    expect(env()).not.toBeNull()
  })

  it('builds the three places into the workshop, each with its own named hotspot', async () => {
    await enter()
    for (const place of ['workbench', 'creature-pod', 'colour-shelf']) expect(document.querySelector(`[data-place="${place}"]`), place).not.toBeNull()
    expect(screen.getByRole('button', { name: /The Impossible Invention: the workbench/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Design a Peculiar Creature: the creature pod/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /The Colour Alchemy: the shelf of colour bottles/ })).toBeInTheDocument()
    expect(document.querySelector('[data-grand-inventorium]')).toHaveAttribute('data-grand-inventorium', 'half-built')
    expect(document.querySelector('[data-airship="tethered"]')).toHaveAttribute('data-coloured', 'false')
  })

  it('Barnaby greets a first visit with the approved line, and his button repeats it', async () => {
    await enter()
    expect(document.querySelector('[data-live-announcer]')).toHaveTextContent(`Barnaby Fizzwick: ${GREETING}`)
    expect(document.querySelector('[data-character="barnaby-fizzwick"]')).toHaveAttribute('aria-hidden', 'true')
    expect(document.querySelector('[data-part="whistle"]')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Barnaby Fizzwick. Hear it again' }))
    await flush()
    expect(document.querySelector('[data-speech-bubble], [data-bubble]')?.textContent ?? document.querySelector('[data-live-announcer]')?.textContent).toContain(GREETING)
  })

  it('the curiosities are buttons that react', async () => {
    await enter()
    for (const c of peculiarAtelierSpec.discoverables) expect(screen.getByRole('button', { name: c.label })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Bell on a string' }))
    await flush()
    expect(document.querySelector('[data-curiosity-caption]')).toHaveTextContent('The bell swings and rings softly. Ting!')
  })

  it.each(IDS)('%s opens its own activity, records the discovery, and Escape brings focus back', async (id) => {
    await enter()
    tray(id).focus()
    await openActivity(id)
    expect(document.querySelector(`[data-activity-view="${id}"]`)).not.toBeNull()
    expect(useProgressStore.getState().activity[REALM].discovered).toContain(id)
    fireEvent.keyDown(window, { key: 'Escape' })
    await flush()
    expect(view()).toBeNull()
    expect(tray(id)).toHaveFocus()
  })
})

describe('PA1 entrance over the real workshop', () => {
  it('the first entry plays The Living Brushes, with the workshop mounted underneath and hidden', async () => {
    renderRealm(peculiarAtelierSpec)
    await flush(20)
    expect(document.querySelector('[data-atelier-entry]')).toHaveAttribute('data-atelier-entry', 'full')
    expect(document.querySelector('[data-atelier-veil]')).not.toBeNull()
    expect(env()).not.toBeNull()
    expect(document.querySelector('[data-play-plane]')).toHaveAttribute('inert')
  })

  it('a return visit (even with a saved seen flag) plays The Living Brushes again, then the workshop', async () => {
    useProgressStore.getState().markEntranceSeen(REALM)
    renderRealm(peculiarAtelierSpec)
    await flush(20)
    expect(document.querySelector('[data-atelier-entry]')).toHaveAttribute('data-atelier-entry', 'full')
    expect(document.querySelectorAll('[data-atelier-brush]')).toHaveLength(5)
    expect(document.querySelector('[data-atelier-shutter]')).toBeNull()
    await flush(6600)
    expect(document.querySelector('[data-atelier-entry]')).toBeNull()
    expect(document.querySelector('[data-play-plane]')).not.toHaveAttribute('inert')
  })
})

describe('the three activities (design §6.13–6.15)', () => {
  it('The Impossible Invention: any parts work; the lever asks gently for another part first', async () => {
    await enter()
    await openActivity('impossible-invention')
    click('[data-base-choice="basket"]')
    click('[data-lever]')
    await flush()
    expect(document.querySelector('[data-invention-caption]')).toHaveTextContent(INVENTION_LINES.oneMore)
    click('[data-part-choice="wheels"]')
    click('[data-snap="bottom"]')
    click('[data-part-choice="balloon"]')
    click('[data-snap="top"]')
    expect(view()).toHaveAttribute('data-parts', '2')
    fireEvent.keyDown(view() as HTMLElement, { key: 'ArrowRight' })
    expect(view()).toHaveAttribute('data-turn', '1')
    click('[data-lever]')
    await flush()
    expect(view()).toHaveAttribute('data-phase', 'performing')
    expect(document.querySelector('[data-invention-caption]')?.textContent).toContain('Your invention')
    await flush(3100)
    expect(view()).toHaveAttribute('data-phase', 'done')
    click('[data-save]')
    await flush()
    expect(useProgressStore.getState().creations.filter((c) => c.kind === 'invention')).toHaveLength(1)
  })

  it('playing The Impossible Invention completes it, lights a lantern and floats the invention over the workshop', async () => {
    await enter()
    await playInvention()
    expect(useProgressStore.getState().realms[REALM].challengesCompleted).toEqual(['impossible-invention'])
    expect(lanterns()).toBe('One lantern is lit.')
    expect(document.querySelector('[data-restored="invention"]')).not.toBeNull()
    expect(atelierSession.get().lastInvention?.base).toBe('barrel')
  })

  it('Design a Peculiar Creature: a blank carousel asks gently; waking saves the creature to the shelf', async () => {
    await enter()
    await openActivity('peculiar-creature')
    click('[data-creature-next]')
    await flush()
    expect(document.querySelector('[data-creature-caption]')).toHaveTextContent(CREATURE_LINES.oneMore)
    expect(document.querySelector('[data-carousel="body"]')).toHaveAttribute('data-glow', 'true')
    cleanup()
    useProgressStore.getState().resetProgress()
    await enter()
    await playCreature()
    expect(useProgressStore.getState().realms[REALM].challengesCompleted).toEqual(['peculiar-creature'])
    expect(useProgressStore.getState().creations.filter((c) => c.kind === 'creature')).toHaveLength(1)
    expect(document.querySelector('[data-restored="creature"]')).not.toBeNull()
  })

  it('The Colour Alchemy: a different colour is lovely and gently asks again; the request completes it and colours the mural', async () => {
    await enter()
    await openActivity('colour-alchemy')
    click('[data-bottle="blue"]')
    click('[data-bottle="white"]')
    await flush(2100)
    expect(document.querySelector('[data-name-plate]')).toHaveTextContent('Light blue: Sapphire and Moonmilk')
    const request = ALL_REQUESTS.find((r) => r.id === view()?.dataset.request)
    click(`[data-paint="${request?.part ?? 'balloon'}"]`)
    await flush()
    expect(document.querySelector('[data-alchemy-caption]')).toHaveTextContent('What a lovely light blue!')
    click('[data-empty-glass]')
    expect(document.querySelector('[data-alchemy-caption]')).toHaveTextContent(ALCHEMY_LINES.emptyGlass)
    cleanup()
    useProgressStore.getState().resetProgress()
    await enter()
    await playAlchemy()
    expect(useProgressStore.getState().realms[REALM].challengesCompleted).toEqual(['colour-alchemy'])
    expect(document.querySelector('[data-mural]')).toHaveAttribute('data-mural', 'coloured')
    expect(document.querySelector('[data-airship="tethered"]')).toHaveAttribute('data-coloured', 'true')
  })
})

describe('the Grand Inventorium finale (design §5.5)', () => {
  it('the second activity wakes the workshop once: the finale plays, Barnaby tosses his hat, and it ends awake', async () => {
    useProgressStore.getState().completeChallenge(REALM, 'colour-alchemy')
    await enter()
    await playInvention(false)
    // The reveal plays first; then the finale takes over once.
    for (let i = 0; i < 20 && !document.querySelector('[data-atelier-finale]'); i++) await flush(100)
    expect(document.querySelectorAll('[data-atelier-finale]')).toHaveLength(1)
    expect(document.querySelectorAll('[data-finale-piece]')).toHaveLength(8)
    const captions = new Set<string>()
    let tossed = false
    // Watch each beat as it happens, until FinaleLayer ends the finale at its 8 s cap.
    for (let i = 0; i < 60 && document.querySelector('[data-atelier-finale]'); i++) {
      captions.add(document.querySelector('[data-finale-caption]')?.textContent ?? '')
      if (document.querySelector('[data-character="barnaby-fizzwick"]')?.getAttribute('data-hat-toss') === 'true') tossed = true
      await flush(250)
    }
    expect([...captions]).toEqual(expect.arrayContaining(['Everything is waking up.', 'Thank you, little inventor!']))
    expect(tossed).toBe(true)
    expect(document.querySelector('[data-atelier-finale]')).toBeNull()
    expect(document.querySelector('[data-character="barnaby-fizzwick"]')).toHaveAttribute('data-hat-toss', 'false')
    expect(useProgressStore.getState().activity[REALM].finaleSeen).toBe(true)
    expect(document.querySelector('[data-grand-inventorium]')).toHaveAttribute('data-grand-inventorium', 'running')
    expect(screen.getByRole('button', { name: 'Watch the finale again' })).toBeInTheDocument()
  })

  it('level 3 opens the dome and lets paper shapes drift; under Still scene the finale shows its end state', async () => {
    await enter({ level: 3, still: true })
    expect(env()).toHaveAttribute('data-level', '3')
    expect(document.querySelector('[data-dome]')).toHaveAttribute('data-dome', 'open')
    fireEvent.click(screen.getByRole('button', { name: 'Watch the finale again' }))
    await flush()
    expect(document.querySelector('[data-atelier-finale]')).toHaveAttribute('data-atelier-finale', 'still')
    expect(document.querySelectorAll('[data-finale-shape]')).toHaveLength(0)
  })
})

describe('motion and layout', () => {
  it.each(TEST_STAGES.map((s) => [s.name, s] as const))('lays out at the %s stage, with every hotspot present', async (_n, stage) => {
    await enter({ stage })
    expect(document.querySelectorAll('[data-hotspot]').length).toBe(3 + 1 + peculiarAtelierSpec.discoverables.length)
  })

  it('Still scene and lite keep every control and run no loops, even fully restored', async () => {
    await enter({ still: true, lite: true, level: 3 })
    const stage = document.querySelector('[data-realm-stage]')
    expect(stage).toHaveAttribute('data-still', 'true')
    expect(stage?.innerHTML).not.toMatch(/animate-/)
    expect(document.querySelectorAll('[data-tray]')).toHaveLength(3)
  })

  it('full detail drifts three airships and bobs the islands; lite keeps one airship', async () => {
    await enter()
    expect(document.querySelectorAll('[data-airship="drifting"]')).toHaveLength(3)
    expect(document.querySelector('[data-island]')?.getAttribute('class')).toContain('animate-')
    cleanup()
    await enter({ lite: true })
    expect(document.querySelectorAll('[data-airship="drifting"]')).toHaveLength(1)
  })

  it('mounting and unmounting 10 times leaves no listeners or timers behind', async () => {
    const before = vi.getTimerCount()
    const listeners = trackListeners()
    try {
      for (let i = 0; i < 10; i++) {
        const v = await enter()
        v.unmount()
      }
      expect(listeners.net()).toBe(0)
    } finally {
      listeners.restore()
    }
    // Every mount now plays the full cinematic (it used to be the short transition after the
    // first), and one short timer chain started by the last mount finishes on its own within
    // about 2 s of the unmount (measured: 1 after the loop, 0 by 2.1 s and still 0 at 12 s).
    // Let it finish; an interval or a re-arming loop left behind would still be counted.
    await flush(2100)
    expect(vi.getTimerCount()).toBe(before)
  })
})
