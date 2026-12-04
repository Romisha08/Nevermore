import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { pickContent } from '@core/realm/contentPicker'
import type { ActivityRun } from '@core/realm/types'

import { WILDS_ACTIVITIES } from '../../whisperingWildsSpec'
import { fakeCharacter, fakeRun } from '../viewKit'
import { PATH_PUZZLES } from './content'
import LostForestPaths from './LostForestPaths'
import { distractors, fits, gapIndexes } from './rules'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
})

function view(run: ActivityRun) {
  const announce = vi.fn()
  const character = fakeCharacter()
  render(<LostForestPaths definition={WILDS_ACTIVITIES[0]} run={run} character={character} announce={announce} demoRequest={0} still={false} />)
  return { announce, character }
}

const el = (selector: string) => {
  const found = document.querySelector<HTMLElement>(selector)
  if (!found) throw new Error(`missing ${selector}`)
  return found
}

describe('Lost Forest Paths view (design §6.1)', () => {
  it.each([1, 2, 3] as const)('tier %i: a round is finished with the keyboard alone', async (tier) => {
    const user = userEvent.setup()
    const run = fakeRun({ tier, seed: 5 })
    const puzzle = pickContent(PATH_PUZZLES, tier, 5, new Set())
    view(run)
    expect(el('[data-activity-view]').dataset.puzzle).toBe(puzzle.id)
    const used = new Set<string>()
    for (const g of gapIndexes(puzzle)) {
      const stone = puzzle.stones.find((s) => !used.has(s.id) && fits(puzzle, g, s.token))
      if (!stone) throw new Error('unsolvable')
      used.add(stone.id)
      el(`[data-piece="${stone.id}"]`).focus()
      await user.keyboard('{Enter}')
      el(`[data-drop-slot="cell-${String(g)}"]`).focus()
      await user.keyboard('{Enter}')
    }
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(run.notYet).not.toHaveBeenCalled()
  })

  it('a stone that does not fit glides back and counts as "not yet"', async () => {
    const user = userEvent.setup()
    const run = fakeRun({ tier: 1, seed: 5 })
    const puzzle = pickContent(PATH_PUZZLES, 1, 5, new Set())
    view(run)
    const wrong = distractors(puzzle)[0]
    await user.click(el(`[data-piece="${wrong.id}"]`))
    await user.click(el(`[data-drop-slot="cell-${String(gapIndexes(puzzle)[0])}"]`))
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(el(`[data-piece="${wrong.id}"]`)).toBeInTheDocument()
  })

  it('reads the pattern as text, and names every gap', () => {
    const { announce } = view(fakeRun({ tier: 1, seed: 5 }))
    expect(announce).toHaveBeenCalledWith(expect.stringMatching(/^The pattern so far: /))
    for (const slot of document.querySelectorAll('[data-drop-slot]')) expect(slot).toHaveAccessibleName(/^(Gap|Stone|The hollow)/)
  })

  it('the hint ladder lights a gap, then takes distractors away and Salem points', () => {
    const run = fakeRun({ tier: 1, seed: 5, hintStep: 3 })
    const puzzle = pickContent(PATH_PUZZLES, 1, 5, new Set())
    const { character } = view(run)
    expect(document.querySelector('[data-highlight="true"]')).not.toBeNull()
    for (const d of distractors(puzzle)) expect(document.querySelector(`[data-piece="${d.id}"]`)).toBeNull()
    expect(character.react).toHaveBeenCalledWith('point')
  })

  it('every stone shows a shape and a carved mark', () => {
    view(fakeRun({ tier: 2, seed: 9 }))
    for (const stone of document.querySelectorAll('[data-stone]')) {
      expect(stone.querySelector('path')).not.toBeNull()
      expect(stone.querySelector('[data-glyph]')).not.toBeNull()
    }
    expect(screen.getAllByRole('button').length).toBeGreaterThan(3)
  })
})
