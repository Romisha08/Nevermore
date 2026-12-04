import { act, cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { audioManager } from '@core/audio/audioManager'
import { useProgressStore } from '@core/progress'
import { realmRegistry } from '@core/routing/realmRegistry'
import { REALM_IDS } from '@core/types/realm'
import type { RealmId } from '@core/types/realm'

import { FORBIDDEN_WORDS, KINGDOM_SKILLS, findForbiddenWords } from './atlasContent'
import { renderAtlas, setWindow, settle } from './atlasSceneTestKit'
import { resetWelcomeForTests } from './atlasUiStore'
import { resetDetailForTests } from './detailLevel'
import { HIDE_DELAY_MS } from './hooks/useAtlasInteractions'
import { pointerDown, pointerEnter, pointerLeave } from './pointerTestKit'
import { CASTLE_LINES, ENTER_LINE, WELCOME_LINES } from './morrowAtlasDialogue'

vi.mock('howler', async () => ({ Howl: (await import('./atlasSceneTestKit')).FakeHowl, Howler: { volume: () => 1, mute: () => undefined } }))
vi.mock('framer-motion', async () => (await import('./atlasSceneTestKit')).framerStub())

const { AtlasScene } = await import('./AtlasScene')

const name = (id: RealmId) => realmRegistry[id].name
const marker = (id: RealmId) => screen.getByRole('button', { name: new RegExp(`^${name(id)},`) })
const panel = (id: RealmId) => screen.queryByRole('region', { name: name(id) })
const hover = (el: Element) => {
  pointerEnter(el, 'mouse')
}
const unhover = (el: Element) => {
  pointerLeave(el, 'mouse')
}
const mouseClick = (el: Element) => {
  pointerDown(el, 'mouse')
  fireEvent.click(el, { detail: 1 })
}
/** A real tap: the finger "enters", presses, focuses the button, clicks and lifts. */
const tap = (el: HTMLElement) => {
  pointerEnter(el, 'touch')
  pointerDown(el, 'touch')
  act(() => {
    el.focus()
  })
  fireEvent.click(el, { detail: 1 })
  pointerLeave(el, 'touch')
}
const where = () => screen.getByTestId('where').textContent
const visited = () => REALM_IDS.filter((id) => useProgressStore.getState().realms[id].visited)
const afterTravel = () => {
  act(() => {
    vi.advanceTimersByTime(600)
  })
}

let sfx: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  setWindow(1280, 720)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  sfx = vi.spyOn(audioManager, 'playSfx')
  resetWelcomeForTests()
  resetDetailForTests()
  act(() => {
    useProgressStore.getState().resetProgress()
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('AtlasScene: hover for details, click to enter', () => {
  it('lists the castle, then the six kingdoms in reading order, with registry names and status', async () => {
    renderAtlas(AtlasScene)
    await settle()
    const castle = screen.getByRole('button', { name: "The Curious Children's Society castle" })
    const items = within(screen.getByRole('list', { name: 'The six kingdoms' })).getAllByRole('button')
    expect(items.map((b) => b.getAttribute('aria-label'))).toEqual(REALM_IDS.map((id) => `${name(id)}, not explored yet`))
    expect(items.map((b) => b.textContent)).toEqual(REALM_IDS.map((id) => name(id)))
    expect(castle.compareDocumentPosition(items[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it.each(REALM_IDS)('pointing at %s lifts it and shows name, description, skills and status, with no Enter button', async (id) => {
    renderAtlas(AtlasScene)
    await settle()
    hover(marker(id))
    const details = panel(id)
    expect(details).not.toBeNull()
    if (!details) return
    expect(details).not.toHaveAttribute('aria-modal')
    expect(within(details).getByText('Not explored yet')).toBeInTheDocument()
    expect(within(details).getByText(realmRegistry[id].tagline)).toBeInTheDocument()
    expect(within(details).getByText(KINGDOM_SKILLS[id])).toBeInTheDocument()
    expect(within(details).queryByRole('button', { name: /enter|explore/i })).toBeNull()
    expect(document.querySelector(`[data-kingdom="${id}"][data-lit="shown"]`)).not.toBeNull()
    expect(marker(id)).toHaveAttribute('data-shown', 'true')
    expect(useProgressStore.getState().realms[id].visited).toBe(false)
  })

  it('keeps the details while the pointer moves from the kingdom onto the panel, and hides them when it leaves both', async () => {
    renderAtlas(AtlasScene)
    await settle()
    hover(marker('clockwork-crypt'))
    unhover(marker('clockwork-crypt'))
    const details = panel('clockwork-crypt') as HTMLElement
    pointerEnter(details, 'mouse')
    act(() => {
      vi.advanceTimersByTime(HIDE_DELAY_MS * 3)
    })
    expect(panel('clockwork-crypt')).not.toBeNull()
    pointerLeave(details, 'mouse')
    act(() => {
      vi.advanceTimersByTime(HIDE_DELAY_MS)
    })
    expect(panel('clockwork-crypt')).toBeNull()
    expect(screen.getByText('Where shall we explore?')).toBeInTheDocument()
  })

  it('pointing at a kingdom before the welcome starts means the welcome never pops up', async () => {
    renderAtlas(AtlasScene)
    await settle()
    hover(marker('hollow-hearth'))
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.queryByText(WELCOME_LINES[0])).toBeNull()
  })

  it('pointing at another kingdom switches the details at once', async () => {
    renderAtlas(AtlasScene)
    await settle()
    hover(marker('whispering-wilds'))
    unhover(marker('whispering-wilds'))
    hover(marker('midnight-athenaeum'))
    expect(panel('whispering-wilds')).toBeNull()
    expect(panel('midnight-athenaeum')).not.toBeNull()
  })

  it.each(REALM_IDS)('a single click on %s enters it at once, marking only it visited', async (id) => {
    renderAtlas(AtlasScene)
    await settle()
    hover(marker(id))
    mouseClick(marker(id))
    expect(sfx).toHaveBeenCalledWith('ui.realm-enter')
    expect(visited()).toEqual([id])
    expect(document.querySelector('[data-travel-fade]')).not.toBeNull()
    expect(screen.getByText(ENTER_LINE)).toBeInTheDocument()
    afterTravel()
    expect(where()).toBe(`/realm/${id}`)
  })

  it('a click enters even without hovering first, and a second click while travelling does nothing', async () => {
    renderAtlas(AtlasScene)
    await settle()
    mouseClick(marker('hollow-hearth'))
    mouseClick(marker('thornveil-conservatory'))
    expect(visited()).toEqual(['hollow-hearth'])
    afterTravel()
    expect(where()).toBe('/realm/hollow-hearth')
  })

  it('keyboard: focus shows the details, Enter or Space opens the kingdom', async () => {
    renderAtlas(AtlasScene)
    await settle()
    const wilds = marker('whispering-wilds')
    act(() => {
      wilds.focus()
    })
    expect(panel('whispering-wilds')).not.toBeNull()
    expect(document.querySelector('[data-atlas-live]')?.textContent).toMatch(/^The Whispering Wilds\. Not explored yet\. /)
    expect(visited()).toEqual([])
    fireEvent.click(wilds, { detail: 0 })
    expect(visited()).toEqual(['whispering-wilds'])
    afterTravel()
    expect(where()).toBe('/realm/whispering-wilds')
  })

  it('keyboard: Escape dismisses the details without entering, and focus stays on the kingdom', async () => {
    renderAtlas(AtlasScene)
    await settle()
    const crypt = marker('clockwork-crypt')
    act(() => {
      crypt.focus()
    })
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(panel('clockwork-crypt')).toBeNull()
    expect(crypt).toHaveFocus()
    expect(visited()).toEqual([])
  })

  it('shows visited kingdoms as visited after a remount, and resetProgress clears them', async () => {
    const first = renderAtlas(AtlasScene)
    await settle()
    mouseClick(marker('midnight-athenaeum'))
    afterTravel()
    first.unmount()
    renderAtlas(AtlasScene)
    await settle()
    expect(marker('midnight-athenaeum')).toHaveAccessibleName('The Midnight Athenaeum, visited')
    expect(marker('whispering-wilds')).toHaveAccessibleName('The Whispering Wilds, not explored yet')
    hover(marker('midnight-athenaeum'))
    expect(within(panel('midnight-athenaeum') as HTMLElement).getByText('Visited')).toBeInTheDocument()
    cleanup()
    act(() => {
      useProgressStore.getState().resetProgress()
    })
    renderAtlas(AtlasScene)
    await settle()
    expect(marker('midnight-athenaeum')).toHaveAccessibleName('The Midnight Athenaeum, not explored yet')
  })

  it('the castle shows a Morrow line with a chime and never navigates', async () => {
    renderAtlas(AtlasScene)
    await settle()
    mouseClick(screen.getByRole('button', { name: "The Curious Children's Society castle" }))
    expect(screen.getByText(CASTLE_LINES[0])).toBeInTheDocument()
    expect(sfx).toHaveBeenCalledWith('character.morrow-speak')
    expect(where()).toBe('/atlas')
  })

  it('shows no progress, count, step, "next" or blocking words anywhere on the map, and no Enter button anywhere', async () => {
    renderAtlas(AtlasScene)
    await settle()
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    const stage = document.querySelector('[data-atlas-stage]') as HTMLElement
    expect(findForbiddenWords(stage.textContent ?? '')).toEqual([])
    expect(stage.textContent).not.toMatch(/\d/)
    expect(FORBIDDEN_WORDS).toContain('locked')
    for (const b of within(stage).getAllByRole('button')) expect(b).toBeEnabled()
    expect(screen.queryByRole('button', { name: /^(enter|explore)$/i })).toBeNull()
  })

  it('never reads challenge progress or the opening flag, in any Atlas source file', () => {
    const sources = import.meta.glob<string>(['./**/*.ts', './**/*.tsx', '!./**/*.test.*'], { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(sources).length).toBeGreaterThan(30)
    for (const [file, text] of Object.entries(sources)) {
      for (const f of ['challengesCompleted', 'unlockedAt', 'hasSeenOpening']) expect(text, `${file} reads ${f}`).not.toContain(f)
    }
  })
})

describe('Touch: first tap peeks, second tap enters', () => {
  it.each(REALM_IDS)('%s: the first tap shows details and enters nothing; a second tap on it enters', async (id) => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    tap(marker(id))
    expect(panel(id)).not.toBeNull()
    expect(visited()).toEqual([])
    expect(where()).toBe('/atlas')
    tap(marker(id))
    expect(visited()).toEqual([id])
    afterTravel()
    expect(where()).toBe(`/realm/${id}`)
  })

  it('tapping a different kingdom only switches the details', async () => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    tap(marker('whispering-wilds'))
    tap(marker('hollow-hearth'))
    expect(panel('hollow-hearth')).not.toBeNull()
    expect(visited()).toEqual([])
  })

  it('Close or tapping empty map dismisses the details, and the next tap peeks again instead of entering', async () => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    tap(marker('peculiar-atelier'))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(panel('peculiar-atelier')).toBeNull()
    tap(marker('peculiar-atelier'))
    expect(panel('peculiar-atelier')).not.toBeNull()
    fireEvent.click(document.querySelector('[data-atlas-stage]') as Element, { detail: 1 })
    expect(panel('peculiar-atelier')).toBeNull()
    tap(marker('peculiar-atelier'))
    expect(visited()).toEqual([])
  })

  it('the details stay up after the finger lifts (no hover on touch)', async () => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    tap(marker('clockwork-crypt'))
    pointerLeave(marker('clockwork-crypt'), 'touch')
    fireEvent.blur(marker('clockwork-crypt'))
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(panel('clockwork-crypt')).not.toBeNull()
  })
})

describe('Morrow on the Atlas (task E3)', () => {
  it('welcomes a child who has never entered a kingdom, and never advances on a timer', async () => {
    renderAtlas(AtlasScene)
    await settle()
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    expect(screen.getByText(WELCOME_LINES[0])).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByText(WELCOME_LINES[0])).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next →' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next →' }))
    expect(screen.getByText(WELCOME_LINES[2])).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Okay!' }))
    expect(screen.getByText('Where shall we explore?')).toBeInTheDocument()
  })

  it('a kingdom can be entered in the middle of the welcome: Morrow is never a required step', async () => {
    renderAtlas(AtlasScene)
    await settle()
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    mouseClick(marker('thornveil-conservatory'))
    expect(visited()).toEqual(['thornveil-conservatory'])
  })

  it('pointing at a kingdom ends the welcome, and a second mount in the session does not replay it', async () => {
    const first = renderAtlas(AtlasScene)
    await settle()
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    hover(marker('thornveil-conservatory'))
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull()
    first.unmount()
    renderAtlas(AtlasScene)
    await settle()
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.queryByText(WELCOME_LINES[0])).toBeNull()
  })

  it('is silent on arrival once any kingdom has been entered: no line, no chime', async () => {
    act(() => {
      useProgressStore.getState().markVisited('whispering-wilds')
    })
    renderAtlas(AtlasScene)
    await settle()
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.queryByText(WELCOME_LINES[0])).toBeNull()
    expect(sfx).not.toHaveBeenCalledWith('character.morrow-speak')
    expect(screen.getByText('Where shall we explore?')).toBeInTheDocument()
  })

  it('Help never mentions an Enter button', async () => {
    act(() => {
      useProgressStore.getState().markVisited('whispering-wilds')
    })
    renderAtlas(AtlasScene)
    await settle()
    fireEvent.click(screen.getByRole('button', { name: 'Help' }))
    expect(screen.getByText(/Peek at any land/)).toBeInTheDocument()
    expect(screen.queryByText(/Tap Enter/i)).toBeNull()
  })
})

describe('Map tools and the kingdom picker on a phone (task E4)', () => {
  it('shows no map tools on a desktop', async () => {
    setWindow(1920, 1080)
    renderAtlas(AtlasScene)
    await settle()
    expect(screen.queryByRole('button', { name: 'Zoom in' })).toBeNull()
  })

  it('offers zoom, whole map and a picker of all six in order; choosing one peeks, then a tap on the island enters', async () => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    for (const label of ['Zoom in', 'Zoom out', 'Show the whole map']) expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Kingdoms' }))
    const options = within(screen.getByRole('region', { name: 'Choose a kingdom' })).getAllByRole('button')
    expect(options.map((o) => o.getAttribute('aria-label'))).toEqual(REALM_IDS.map((id) => `${name(id)}, not explored yet`))
    fireEvent.click(options[3])
    expect(screen.queryByRole('region', { name: 'Choose a kingdom' })).toBeNull()
    expect(panel('thornveil-conservatory')).not.toBeNull()
    expect(visited()).toEqual([])
    tap(marker('thornveil-conservatory'))
    expect(visited()).toEqual(['thornveil-conservatory'])
  })

  it('Escape closes the picker before the details', async () => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    tap(marker('clockwork-crypt'))
    fireEvent.click(screen.getByRole('button', { name: 'Kingdoms' }))
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('region', { name: 'Choose a kingdom' })).toBeNull()
    expect(panel('clockwork-crypt')).not.toBeNull()
  })

  it('keeps every kingdom name in the DOM on a phone, showing only the peeked one', async () => {
    setWindow(390, 844)
    renderAtlas(AtlasScene)
    await settle()
    expect([...document.querySelectorAll('[data-label]')].every((l) => l.classList.contains('sr-only'))).toBe(true)
    tap(marker('hollow-hearth'))
    const shown = [...document.querySelectorAll('[data-label]')].filter((l) => !l.classList.contains('sr-only'))
    expect(shown.map((l) => l.textContent)).toEqual([name('hollow-hearth')])
  })
})
