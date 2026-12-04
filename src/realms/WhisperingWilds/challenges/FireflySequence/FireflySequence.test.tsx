import { act, cleanup, fireEvent, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { pickContent } from '@core/realm/contentPicker'
import type { ActivityRun } from '@core/realm/types'

import { WILDS_ACTIVITIES } from '../../whisperingWildsSpec'
import { fakeCharacter, fakeRun } from '../viewKit'
import FireflySequence from './FireflySequence'
import { FIREFLY_GLYPHS, FIREFLY_ROUNDS, scheduleLength } from './sequence'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

beforeEach(() => {
  // Timers also move with real time, so user-event's own waits still resolve.
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function view(run: ActivityRun, still = false) {
  const announce = vi.fn()
  render(<FireflySequence definition={WILDS_ACTIVITIES[1]} run={run} character={fakeCharacter()} announce={announce} demoRequest={0} still={still} />)
  return announce
}

const firefly = (i: number) => {
  const el = document.querySelector<HTMLButtonElement>(`[data-firefly="${String(i)}"]`)
  if (!el) throw new Error(`no firefly ${String(i)}`)
  return el
}
const mode = () => document.querySelector<HTMLElement>('[data-activity-view]')?.dataset.mode
const watchAll = (seq: readonly number[]) => {
  act(() => {
    vi.advanceTimersByTime(scheduleLength(seq) + 300)
  })
}

describe('Firefly Sequence view (design §6.2)', () => {
  const round = pickContent(FIREFLY_ROUNDS, 1, 3, new Set())

  it('lights each firefly in turn with its shape, number and words, then it is the child’s turn', () => {
    const announce = view(fakeRun({ tier: 1, seed: 3 }))
    expect(mode()).toBe('watch')
    act(() => {
      vi.advanceTimersByTime(10)
    })
    const first = round.sequence[0]
    expect(firefly(first)).toHaveAttribute('data-lit', 'true')
    expect(firefly(first).querySelector('[data-order="1"]')).not.toBeNull()
    expect(firefly(first).querySelector(`[data-glyph="${FIREFLY_GLYPHS[first]}"]`)).not.toBeNull()
    expect(announce).toHaveBeenCalledWith(`Firefly 1: ${FIREFLY_GLYPHS[first]}`)
    watchAll(round.sequence)
    expect(mode()).toBe('answer')
  })

  it('taps during the dance do nothing, and the answer phase never times out', () => {
    const run = fakeRun({ tier: 1, seed: 3 })
    view(run)
    fireEvent.click(firefly(round.sequence[0]))
    watchAll(round.sequence)
    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000)
    })
    expect(mode()).toBe('answer')
    expect(run.notYet).not.toHaveBeenCalled()
  })

  it('works with the keyboard: tapping the whole sequence in order finishes the round', async () => {
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })
    const run = fakeRun({ tier: 1, seed: 3 })
    view(run)
    watchAll(round.sequence)
    for (const f of round.sequence) {
      firefly(f).focus()
      await user.keyboard('{Enter}')
    }
    expect(run.fit).toHaveBeenCalled()
    expect(run.notYet).not.toHaveBeenCalled()
  })

  it('a miss replays up to the miss, then the child carries on with the next firefly glowing', () => {
    const run = fakeRun({ tier: 1, seed: 3 })
    view(run)
    watchAll(round.sequence)
    fireEvent.click(firefly(round.sequence[0]))
    const wrong = [0, 1, 2].find((i) => i !== round.sequence[1]) ?? 0
    fireEvent.click(firefly(wrong))
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(mode()).toBe('watch')
    watchAll(round.sequence.slice(0, 1))
    expect(mode()).toBe('answer')
    expect(firefly(round.sequence[1])).toHaveAttribute('data-halo', 'true')
    for (const f of round.sequence.slice(1)) fireEvent.click(firefly(f))
    expect(run.fit).toHaveBeenCalled()
  })

  it('under Still scene, light changes by opacity only', () => {
    view(fakeRun({ tier: 1, seed: 3 }), true)
    expect(document.querySelector('[data-activity-view]')?.innerHTML).not.toMatch(/animate-|transition-/)
  })
})
