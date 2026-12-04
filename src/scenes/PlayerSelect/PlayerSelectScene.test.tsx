import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LEGACY_PROGRESS_KEY, useActiveProfile, useProfileStore } from '@core/profiles'
import { TEXT_MIN, contrastRatio } from '@core/realm/contrast'
import {
  COLOR_INK_BLACK,
  COLOR_LANTERN_AMBER,
  COLOR_LANTERN_AMBER_LIGHT,
  COLOR_NIGHT_DEEP,
  COLOR_NIGHT_ELEVATED,
  COLOR_NIGHT_SURFACE,
  COLOR_PARCHMENT_LIGHT,
  COLOR_PARCHMENT_MID,
  COLOR_PARCHMENT_PALE,
} from '@core/tokens'
import { freshDevice, mustCreate, writeSave } from '@core/profiles/profileTestKit'
import { findForbidden } from '@core/realm/feedbackCopy'
import { findForbiddenWords } from '@/scenes/Atlas/atlasContent'

import { PlayerSelectScene } from './PlayerSelectScene'
import { COPY, changeExplorerLabel, parentQuestion, removeButtonLabel, removeText, removeTitle, removedAnnouncement } from './playerSelectCopy'

vi.mock('howler', async () => ({ Howl: (await import('@/scenes/Atlas/atlasSceneTestKit')).FakeHowl, Howler: { volume: () => 1, mute: () => undefined } }))
vi.mock('framer-motion', async () => (await import('@/scenes/Atlas/atlasSceneTestKit')).framerStub())

/** 0.5 → 8 × 8; 0 → 6 × 6; then repeats. */
function sequence(values: number[]) {
  let i = 0
  return () => values[i++ % values.length] ?? 0
}

function renderScene(random = sequence([0.5, 0.5, 0, 0])) {
  const user = userEvent.setup()
  render(<PlayerSelectScene random={random} />)
  return { user }
}

const status = () => screen.getByRole('status')
const nameField = () => screen.getByLabelText(COPY.nameLabel)
const startButton = () => screen.getByRole('button', { name: COPY.submit })
const settle = () => act(async () => { await Promise.resolve() })

beforeEach(async () => {
  await freshDevice()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('a new device (REQ-P02-05, P03)', () => {
  it('goes straight to creating the first explorer, with one h1 and the approved label', () => {
    renderScene()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(COPY.title)
    expect(screen.getByRole('heading', { level: 2, name: COPY.createHeading })).toHaveFocus()
    expect(nameField()).toHaveAttribute('autocomplete', 'off')
    expect(nameField()).toHaveAttribute('spellcheck', 'false')
    expect(screen.getByText(COPY.hintEmpty)).toBeInTheDocument()
    expect(startButton()).toBeDisabled()
    expect(screen.queryByRole('button', { name: COPY.back })).toBeNull()
  })

  it('creates and chooses the explorer with a preselected free lantern', async () => {
    const { user } = renderScene()
    expect(screen.getByRole('radio', { name: 'Purple moon lantern' })).toHaveAttribute('aria-checked', 'true')
    await user.type(nameField(), '  Ada  ')
    expect(startButton()).toBeEnabled()
    await user.click(startButton())
    await settle()
    const [ada] = useProfileStore.getState().profiles
    expect(ada).toMatchObject({ name: 'Ada', lantern: 'moon', storageKey: LEGACY_PROGRESS_KEY })
    expect(useActiveProfile.getState()).toEqual({ id: ada.id, status: 'ready' })
  })

  it.each([
    ['a'.repeat(21), COPY.hintTooLong],
    ['<Ada>', COPY.hintCharacters],
  ])('gives a kind hint for %j and keeps the button disabled', async (name, hint) => {
    const { user } = renderScene()
    await user.type(nameField(), name)
    expect(screen.getByText(hint)).toBeInTheDocument()
    expect(nameField()).toHaveAccessibleDescription(hint)
    expect(startButton()).toBeDisabled()
  })
})

describe('lanterns (REQ-P04)', () => {
  it('shows taken lanterns as taken, refuses them, and moves with arrow keys over free ones', async () => {
    mustCreate('Ada', 'star')
    const { user } = renderScene()
    await user.click(screen.getByRole('button', { name: COPY.newExplorer }))
    const star = screen.getByRole('radio', { name: 'Gold star lantern, taken' })
    expect(star).toHaveAttribute('aria-disabled', 'true')
    expect(within(star).getByText(COPY.taken)).toBeInTheDocument()
    const moon = screen.getByRole('radio', { name: 'Purple moon lantern' })
    expect(moon).toHaveAttribute('aria-checked', 'true')
    await user.click(star)
    expect(star).toHaveAttribute('aria-checked', 'false')
    moon.focus()
    await user.keyboard('{ArrowRight}')
    const drop = screen.getByRole('radio', { name: 'Blue raindrop lantern' })
    expect(drop).toHaveAttribute('aria-checked', 'true')
    expect(drop).toHaveFocus()
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'White feather lantern' })).toHaveFocus()
  })

  it('draws each lantern as a picture with its own emblem', () => {
    renderScene()
    for (const id of ['moon', 'star', 'drop', 'leaf', 'key', 'feather']) {
      const svg = document.querySelector(`svg[data-lantern="${id}"]`)
      expect(svg, id).not.toBeNull()
      expect(svg?.querySelectorAll('path, polygon, rect, circle').length, id).toBeGreaterThan(6)
    }
  })

  it('refuses a name already on the device', async () => {
    mustCreate('Ada', 'star')
    const { user } = renderScene()
    await user.click(screen.getByRole('button', { name: COPY.newExplorer }))
    await user.type(nameField(), 'ADA')
    expect(screen.getByText(COPY.hintTaken)).toBeInTheDocument()
    expect(startButton()).toBeDisabled()
  })
})

describe('an existing save (REQ-P08-01)', () => {
  it('offers to name the explorer who owns it', async () => {
    writeSave(LEGACY_PROGRESS_KEY, { hasSeenOpening: true, realms: { 'hollow-hearth': { visited: true, challengesCompleted: [], unlockedAt: null } } })
    const before = localStorage.getItem(LEGACY_PROGRESS_KEY)
    const { user } = renderScene()
    expect(screen.getByRole('heading', { level: 2, name: COPY.migrateHeading })).toBeInTheDocument()
    expect(screen.getByText(COPY.migrateText)).toBeInTheDocument()
    await user.type(nameField(), 'Ada')
    await user.click(startButton())
    await settle()
    expect(useProfileStore.getState().profiles[0]?.storageKey).toBe(LEGACY_PROGRESS_KEY)
    expect(localStorage.getItem(LEGACY_PROGRESS_KEY)).toBe(before)
  })
})

describe('returning explorers (REQ-P02)', () => {
  it('lists explorers in creation order with lantern names, and choosing one continues their progress', async () => {
    const ada = mustCreate('Ada', 'moon')
    const ben = mustCreate('Ben', 'leaf')
    const { user } = renderScene()
    const cards = within(screen.getByRole('list', { name: COPY.explorers })).getAllByRole('button')
    expect(cards.map((c) => c.getAttribute('aria-label') ?? c.textContent)).toEqual([
      'Ada, purple moon lantern',
      'Ben, green leaf lantern',
      COPY.newExplorer,
    ])
    for (const card of cards) expect(card.className).toContain('min-h-touch-comfortable')
    await user.click(screen.getByRole('button', { name: 'Ben, green leaf lantern' }))
    await settle()
    expect(useActiveProfile.getState()).toEqual({ id: ben.id, status: 'ready' })
    expect(ada.id).not.toBe(ben.id)
  })

  it('shows and announces the full message instead of New explorer when five exist (REQ-P05)', () => {
    ;(['moon', 'star', 'drop', 'leaf', 'key'] as const).forEach((l, i) => mustCreate(`Kid ${i}`, l))
    renderScene()
    expect(screen.queryByRole('button', { name: COPY.newExplorer })).toBeNull()
    expect(screen.getByText(COPY.full, { selector: 'p:not([role="status"])' })).toBeVisible()
    expect(status()).toHaveTextContent(COPY.full)
  })

  it('a Back button returns from creating to the list', async () => {
    mustCreate('Ada', 'moon')
    const { user } = renderScene()
    await user.click(screen.getByRole('button', { name: COPY.newExplorer }))
    await user.click(screen.getByRole('button', { name: COPY.back }))
    expect(screen.getByRole('button', { name: 'Ada, purple moon lantern' })).toBeInTheDocument()
  })
})

describe('the grown-up area (REQ-P06)', () => {
  async function openGrownUps(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: COPY.grownUps }))
    await user.type(screen.getByLabelText(parentQuestion(8, 8)), '64')
    await user.click(screen.getByRole('button', { name: COPY.parentContinue }))
  }

  it('asks a grown-up question first; a miss shows a neutral line and a new question', async () => {
    mustCreate('Ada', 'moon')
    const { user } = renderScene()
    await user.click(screen.getByRole('button', { name: COPY.grownUps }))
    expect(screen.queryByRole('button', { name: removeButtonLabel('Ada') })).toBeNull()
    await user.type(screen.getByLabelText(parentQuestion(8, 8)), '63')
    await user.click(screen.getByRole('button', { name: COPY.parentContinue }))
    expect(screen.getByText(COPY.parentMiss)).toBeInTheDocument()
    expect(screen.getByLabelText(parentQuestion(6, 6))).toHaveValue('')
    expect(screen.queryByRole('button', { name: removeButtonLabel('Ada') })).toBeNull()
  })

  it('has no time limit', () => {
    vi.useFakeTimers()
    mustCreate('Ada', 'moon')
    render(<PlayerSelectScene random={() => 0.5} />)
    fireEvent.click(screen.getByRole('button', { name: COPY.grownUps }))
    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000)
    })
    expect(screen.getByLabelText(parentQuestion(8, 8))).toBeInTheDocument()
    expect(screen.queryByText(COPY.parentMiss)).toBeNull()
  })

  it('removes only the chosen explorer after confirmation, leaving everyone else\'s data byte-identical', async () => {
    const ada = mustCreate('Ada', 'moon')
    const ben = mustCreate('Ben', 'star')
    const cy = mustCreate('Cy', 'drop')
    writeSave(ada.storageKey, { hasSeenOpening: true })
    writeSave(ben.storageKey, { hasSeenOpening: true, creations: [] })
    writeSave(cy.storageKey, { hasSeenOpening: true, realms: {} })
    const others = () => [localStorage.getItem(ada.storageKey), localStorage.getItem(cy.storageKey)]
    const before = others()
    const { user } = renderScene()
    await openGrownUps(user)

    await user.click(screen.getByRole('button', { name: removeButtonLabel('Ben') }))
    const dialog = screen.getByRole('dialog', { name: removeTitle('Ben') })
    expect(dialog).toHaveAccessibleDescription(removeText('Ben'))
    expect(within(dialog).getByRole('button', { name: COPY.keep })).toHaveFocus()
    await user.tab()
    expect(within(dialog).getByRole('button', { name: COPY.removeConfirm })).toHaveFocus()
    await user.tab()
    expect(within(dialog).getByRole('button', { name: COPY.keep })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(useProfileStore.getState().profiles).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: removeButtonLabel('Ben') }))
    await user.click(screen.getByRole('button', { name: COPY.removeConfirm }))
    await settle()
    expect(useProfileStore.getState().profiles.map((p) => p.name)).toEqual(['Ada', 'Cy'])
    expect(localStorage.getItem(ben.storageKey)).toBeNull()
    expect(others()).toEqual(before)
    expect(status()).toHaveTextContent(removedAnnouncement('Ben'))
  })

  it('Done and Escape hide the removal controls, and the question is asked again next time', async () => {
    mustCreate('Ada', 'moon')
    const { user } = renderScene()
    await openGrownUps(user)
    await user.click(screen.getByRole('button', { name: COPY.done }))
    expect(screen.queryByRole('button', { name: removeButtonLabel('Ada') })).toBeNull()
    await user.click(screen.getByRole('button', { name: COPY.grownUps }))
    expect(screen.getByRole('button', { name: COPY.parentContinue })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Ada, purple moon lantern' })).toBeInTheDocument()
  })
})

describe('copy (REQ-P09-05)', () => {
  const strings = [
    ...Object.values(COPY),
    parentQuestion(7, 8),
    removeTitle('Ada'),
    removedAnnouncement('Ada'),
    removeButtonLabel('Ada'),
    changeExplorerLabel('Ada'),
  ]

  it('uses none of the forbidden words', () => {
    for (const s of strings) {
      expect(findForbiddenWords(s), s).toEqual([])
      expect(findForbidden(s), s).toEqual([])
    }
  })

  it('keeps every text colour pair on this screen at 4.5:1 or better (WCAG 1.4.3)', () => {
    const pairs: [string, string, string][] = [
      ['title, labels, ghost buttons', COLOR_PARCHMENT_LIGHT, COLOR_NIGHT_DEEP],
      ['view headings', COLOR_LANTERN_AMBER_LIGHT, COLOR_NIGHT_DEEP],
      ['hints and the parent-check line', COLOR_PARCHMENT_MID, COLOR_NIGHT_DEEP],
      ['card names', COLOR_PARCHMENT_LIGHT, COLOR_NIGHT_SURFACE],
      ['card names on hover, secondary and remove buttons, Change explorer', COLOR_PARCHMENT_LIGHT, COLOR_NIGHT_ELEVATED],
      ['typed names and the confirmation dialog', COLOR_INK_BLACK, COLOR_PARCHMENT_PALE],
      ['Start exploring and Keep explorer', COLOR_INK_BLACK, COLOR_LANTERN_AMBER],
    ]
    for (const [where, fg, bg] of pairs) expect(contrastRatio(fg, bg), where).toBeGreaterThanOrEqual(TEXT_MIN)
  })

  it('allows "erased" only in the grown-up confirmation text', () => {
    expect(strings.some((s) => /erase/i.test(s))).toBe(false)
    expect(removeText('Ada')).toMatch(/erased/)
  })
})

describe('accessibility audit (Spec 05 task D1, REQ-P09)', () => {
  /** Every button on screen meets 44 × 44 px through the touch-size tokens. */
  function expectTargetSizes(view: string) {
    const buttons = screen.getAllByRole('button', { hidden: true }).concat(screen.queryAllByRole('radio'))
    expect(buttons.length, view).toBeGreaterThan(0)
    for (const b of buttons) {
      const name = `${view}: ${b.getAttribute('aria-label') ?? b.textContent ?? ''}`
      expect(b.className, name).toMatch(/min-h-touch-(min|comfortable)/)
      expect(b.className, name).toMatch(/min-w-touch-(min|comfortable)/)
    }
  }

  it('meets the 44 px minimum on every control in every view, and cards and lanterns meet 56 px', async () => {
    mustCreate('Ada', 'moon')
    const { user } = renderScene()
    expectTargetSizes('list')
    for (const card of within(screen.getByRole('list', { name: COPY.explorers })).getAllByRole('button')) {
      expect(card.className).toContain('min-h-touch-comfortable')
    }
    await user.click(screen.getByRole('button', { name: COPY.newExplorer }))
    expectTargetSizes('create')
    for (const radio of screen.getAllByRole('radio')) expect(radio.className).toContain('min-h-touch-comfortable')
    await user.click(screen.getByRole('button', { name: COPY.back }))
    await user.click(screen.getByRole('button', { name: COPY.grownUps }))
    expectTargetSizes('parent check')
    await user.type(screen.getByLabelText(parentQuestion(8, 8)), '64')
    await user.click(screen.getByRole('button', { name: COPY.parentContinue }))
    expectTargetSizes('grown-ups')
    await user.click(screen.getByRole('button', { name: removeButtonLabel('Ada') }))
    expectTargetSizes('confirm')
  })

  it('has a keyboard order of explorers, then New explorer, then For grown-ups', async () => {
    mustCreate('Ada', 'moon')
    mustCreate('Ben', 'star')
    const { user } = renderScene()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    const order: string[] = []
    for (let i = 0; i < 4; i++) {
      await user.tab()
      const el = document.activeElement
      order.push(el?.getAttribute('aria-label') ?? el?.textContent?.trim() ?? '')
    }
    expect(order).toEqual(['Ada, purple moon lantern', 'Ben, gold star lantern', COPY.newExplorer, COPY.grownUps])
  })

  it('reaches every create control by keyboard alone and creates the explorer', async () => {
    const { user } = renderScene()
    await user.tab()
    expect(nameField()).toHaveFocus()
    await user.keyboard('Ada')
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Purple moon lantern' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    await user.tab()
    expect(startButton()).toHaveFocus()
    await user.keyboard('{Enter}')
    await settle()
    expect(useProfileStore.getState().profiles[0]).toMatchObject({ name: 'Ada', lantern: 'star' })
  })

  it('names every lantern picture for assistive technology only where it carries meaning', () => {
    mustCreate('Ada', 'moon')
    renderScene()
    // On cards the button's name already says the lantern, so the picture is decorative.
    const card = screen.getByRole('button', { name: 'Ada, purple moon lantern' })
    expect(card.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
