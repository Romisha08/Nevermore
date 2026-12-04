import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { pickContent } from '@core/realm/contentPicker'
import type { ActivityRun } from '@core/realm/types'

import { WILDS_ACTIVITIES } from '../../whisperingWildsSpec'
import { fakeCharacter, fakeRun } from '../viewKit'
import AncientTreeRiddles from './AncientTreeRiddles'
import { RIDDLES, answersOf, objectById } from './riddles'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
})

function view(run: ActivityRun) {
  const announce = vi.fn()
  render(<AncientTreeRiddles definition={WILDS_ACTIVITIES[2]} run={run} character={fakeCharacter()} announce={announce} demoRequest={0} still={false} />)
  return announce
}

describe('Ancient Tree Riddles view (design §6.3)', () => {
  it.each([1, 2, 3] as const)('tier %i: examining is free; offering the right thing finishes the round', async (tier) => {
    const user = userEvent.setup()
    const run = fakeRun({ tier, seed: 4 })
    const riddle = pickContent(RIDDLES, tier, 4, new Set())
    view(run)
    for (const id of riddle.objects) await user.click(screen.getByRole('button', { name: new RegExp(`^${objectById(id).name}`) }))
    expect(run.notYet).not.toHaveBeenCalled()
    const answer = answersOf(riddle)[0]
    await user.click(screen.getByRole('button', { name: new RegExp(`^${answer.name}`) }))
    await user.click(screen.getByRole('button', { name: 'Offer to the tree' }))
    expect(run.fit).toHaveBeenCalledTimes(1)
  })

  it('an offering that does not fit comes back with a short reason, and its chips stay visible', async () => {
    const user = userEvent.setup()
    const run = fakeRun({ tier: 1, seed: 4 })
    const riddle = pickContent(RIDDLES, 1, 4, new Set())
    const announce = view(run)
    const wrong = riddle.objects.map(objectById).find((o) => o.id !== answersOf(riddle)[0].id)
    if (!wrong) throw new Error('no wrong object')
    await user.click(screen.getByRole('button', { name: new RegExp(`^${wrong.name}`) }))
    await user.click(screen.getByRole('button', { name: 'Offer to the tree' }))
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[data-chip]')).not.toBeNull()
    expect(announce).toHaveBeenLastCalledWith(expect.stringContaining(wrong.name))
    expect(screen.getByRole('button', { name: `${wrong.name}, looked at` })).toBeInTheDocument()
  })

  it('chips use a tick or a dash shape, never colour alone', async () => {
    const user = userEvent.setup()
    view(fakeRun({ tier: 2, seed: 2 }))
    await user.click(document.querySelectorAll<HTMLButtonElement>('[data-object]')[0])
    for (const chip of document.querySelectorAll('[data-chip]')) {
      expect(chip.querySelector('svg path')).not.toBeNull()
      expect(chip.querySelector('.sr-only')?.textContent).toMatch(/^(yes|no)$/)
    }
  })

  it('at hint step 3 two objects that do not fit fade away; step 2 pulses a clue', () => {
    const riddle = pickContent(RIDDLES, 1, 4, new Set())
    view(fakeRun({ tier: 1, seed: 4, hintStep: 3 }))
    expect(document.querySelectorAll('[data-object]')).toHaveLength(riddle.objects.length - 2)
    expect(document.querySelector(`[data-object="${answersOf(riddle)[0].id}"]`)).not.toBeNull()
    expect(document.querySelector('[data-pulse="true"]')).not.toBeNull()
  })

  it('lights one trunk symbol per finished round', () => {
    view(fakeRun({ tier: 1, seed: 4, round: 2 }))
    expect(document.querySelectorAll('[data-symbol-lit="true"]')).toHaveLength(2)
  })
})
