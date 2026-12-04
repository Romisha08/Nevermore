import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ActivityRun, ActivityViewProps, CharacterApi, Tier } from '@core/realm/types'

import { HEARTH_ACTIVITIES } from '../hollowHearthSpec'
import { KINDNESS_PROBLEMS } from './KindnessChoice/content'
import KindnessChoice from './KindnessChoice/KindnessChoice'
import { SHOES_SITUATIONS } from './WalkInTheirShoes/content'
import WalkInTheirShoes from './WalkInTheirShoes/WalkInTheirShoes'
import { FEELING_SCENES } from './WhatAreTheyFeeling/content'
import WhatAreTheyFeeling from './WhatAreTheyFeeling/WhatAreTheyFeeling'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

function makeRun(tier: Tier, seed: number, hintStep: ActivityRun['hintStep'] = 0): ActivityRun & { fit: ReturnType<typeof vi.fn>; notYet: ReturnType<typeof vi.fn> } {
  return { phase: 'playing', round: 0, totalRounds: 4, tier, hintStep, seed, tried: false, fit: vi.fn(), notYet: vi.fn(), skipRound: vi.fn(), finishTogether: vi.fn() }
}

const character: CharacterApi = { say: vi.fn(), react: vi.fn(), look: vi.fn() }

function props(index: number, run: ActivityRun): ActivityViewProps {
  return { definition: HEARTH_ACTIVITIES[index], run, character, announce: vi.fn(), demoRequest: 0, still: false }
}

const sel = (q: string) => {
  const el = document.querySelector<HTMLElement>(q)
  if (!el) throw new Error(`nothing matches ${q}`)
  return el
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('What Are They Feeling? (design §6.16)', () => {
  it.each([1, 2, 3] as const)('tier %i: looking closer is free, and a feeling the moment supports fits after "On we go"', (tier) => {
    const run = makeRun(tier, 7)
    render(<WhatAreTheyFeeling {...props(0, run)} />)
    const id = sel('[data-activity-view]').dataset.scene
    const scene = FEELING_SCENES[tier].find((s) => s.id === id)
    if (!scene) throw new Error('no scene')
    for (const spot of ['face', 'body', 'situation']) {
      fireEvent.click(sel(`[data-look="${spot}"]`))
      expect(sel('[data-feeling-caption]')).toHaveTextContent(scene.looks[spot as 'face'])
    }
    const feeling = scene.tokens.find((t) => scene.plausible[t])
    fireEvent.click(sel(`[data-token="${String(feeling)}"]`))
    expect(sel('[data-heart-lantern]')).toHaveAttribute('data-heart-lantern', String(feeling))
    expect(run.notYet).not.toHaveBeenCalled()
    // An optional second feeling, never required.
    expect(screen.getByRole('group', { name: 'Could it be another feeling too?' })).toBeInTheDocument()
    fireEvent.click(sel('[data-another="no"]'))
    expect(run.fit).toHaveBeenCalledTimes(1)
  })

  it('a less likely feeling gets Tobias’s gentle question and counts as "not yet"; "I’m not sure" is welcome', () => {
    const run = makeRun(1, 3)
    render(<WhatAreTheyFeeling {...props(0, run)} />)
    const scene = FEELING_SCENES[1].find((s) => s.id === sel('[data-activity-view]').dataset.scene)
    if (!scene) throw new Error('no scene')
    fireEvent.click(sel('[data-token="unsure"]'))
    expect(sel('[data-feeling-caption]')).toHaveTextContent('That’s okay! Let’s look at the eyebrows together.')
    expect(run.notYet).not.toHaveBeenCalled()
    fireEvent.click(sel(`[data-token="${scene.leastLikely}"]`))
    expect(sel('[data-feeling-caption]')).toHaveTextContent(/That could be\. What else do .+ shoulders tell us\?/)
    expect(run.notYet).toHaveBeenCalledTimes(1)
  })

  it('at hint step 3 the least likely token leaves and Tobias points', () => {
    const run = makeRun(2, 5, 3)
    render(<WhatAreTheyFeeling {...props(0, run)} />)
    const scene = FEELING_SCENES[2].find((s) => s.id === sel('[data-activity-view]').dataset.scene)
    if (!scene) throw new Error('no scene')
    expect(document.querySelector(`[data-token="${scene.leastLikely}"]`)).toBeNull()
    expect(character.react).toHaveBeenCalledWith('point')
  })

  it('every token shows a face, a name and a shape glyph (never colour alone)', () => {
    render(<WhatAreTheyFeeling {...props(0, makeRun(2, 1))} />)
    for (const b of document.querySelectorAll('[data-token]:not([data-token="unsure"])')) {
      expect(b.querySelector('[data-feeling-face]')).not.toBeNull()
      expect(b.querySelector('[data-glyph]')).not.toBeNull()
      expect(b.textContent?.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('Walk in Their Shoes (design §6.17)', () => {
  it.each([1, 2, 3] as const)('tier %i: both sides, any thought, one kind response; nothing is judged', async (tier) => {
    const run = makeRun(tier, 11)
    render(<WalkInTheirShoes {...props(1, run)} />)
    const s = SHOES_SITUATIONS[tier].find((x) => x.id === sel('[data-activity-view]').dataset.situation)
    if (!s) throw new Error('no situation')
    expect(document.querySelector('[data-response]')).toBeNull()
    fireEvent.click(sel('[data-shoes="a"]'))
    fireEvent.click(sel('[data-thought="1"]'))
    // A nudge toward the other side is a prompt, not a "not yet".
    expect(sel('[data-shoes-caption]')).toHaveTextContent(/has a side too\. Shall we visit\?/)
    expect(document.querySelector('[data-response]')).toBeNull()
    fireEvent.click(sel('[data-shoes="b"]'))
    fireEvent.click(sel('[data-thought="0"]'))
    fireEvent.click(sel(`[data-response="${s.responses[2].id}"]`))
    expect(sel('[data-shoes-caption]')).toHaveTextContent(s.responses[2].outcome)
    await flush(1500)
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(run.notYet).not.toHaveBeenCalled()
  })
})

describe('The Kindness Choice (design §6.18)', () => {
  it.each([1, 2] as const)('tier %i: hear a friend, watch one kind response, then carry on', async (tier) => {
    const run = makeRun(tier, 13)
    render(<KindnessChoice {...props(2, run)} />)
    const p = KINDNESS_PROBLEMS[tier].find((x) => x.id === sel('[data-activity-view]').dataset.problem)
    if (!p) throw new Error('no problem')
    expect(document.querySelector('[data-response]')).toBeNull()
    fireEvent.click(sel(`[data-friend="${p.friends[0].villager}"]`))
    expect(sel('[data-kindness-caption]')).toHaveTextContent(p.friends[0].line)
    expect(document.querySelectorAll('[data-response]')).toHaveLength(p.responses.length)
    fireEvent.click(sel(`[data-response="${p.responses[1].way}"]`))
    expect(sel('[data-kindness-caption]')).toHaveTextContent(p.responses[1].outcome)
    // Trying another way is optional and always gentle.
    fireEvent.click(sel('[data-try-another]'))
    fireEvent.click(sel(`[data-response="${p.responses[0].way}"]`))
    expect(sel('[data-kindness-caption]')).toHaveTextContent(p.responses[0].outcome)
    fireEvent.click(sel('[data-carry-on]'))
    await flush(1500)
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(run.notYet).not.toHaveBeenCalled()
  })

  it('tier 3: the first idea helps a little, and a second kind way completes it', async () => {
    const run = makeRun(3, 17)
    render(<KindnessChoice {...props(2, run)} />)
    const p = KINDNESS_PROBLEMS[3].find((x) => x.id === sel('[data-activity-view]').dataset.problem)
    if (!p) throw new Error('no problem')
    fireEvent.click(sel(`[data-friend="${p.friends[1].villager}"]`))
    fireEvent.click(sel(`[data-response="${p.responses[0].way}"]`))
    expect(sel('[data-kindness-caption]')).toHaveTextContent('That helped a little. Is there another kind way?')
    expect(document.querySelector('[data-carry-on]')).toBeNull()
    fireEvent.click(sel(`[data-response="${p.responses[1].way}"]`))
    fireEvent.click(sel('[data-carry-on]'))
    await flush(1500)
    expect(run.fit).toHaveBeenCalledTimes(1)
  })

  it('responses are text with a pictogram', () => {
    render(<KindnessChoice {...props(2, makeRun(1, 2))} />)
    fireEvent.click(sel('[data-friend]'))
    for (const b of document.querySelectorAll('[data-response]')) {
      expect(b.querySelector('[data-way]')).not.toBeNull()
      expect(b.textContent?.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('keyboard and targets (REQ-R08)', () => {
  it.each([0, 1, 2])('every control in activity %i is a native button with a 56 px target, reachable by Tab', async (index) => {
    vi.useRealTimers()
    const View = [WhatAreTheyFeeling, WalkInTheirShoes, KindnessChoice][index]
    render(<View {...props(index, makeRun(1, 21))} />)
    const user = userEvent.setup()
    const buttons = [...document.querySelectorAll('button')]
    expect(buttons.length).toBeGreaterThan(0)
    for (const b of buttons) {
      expect(b.className).toMatch(/min-h-touch-comfortable/)
      expect(b.className).toMatch(/min-w-touch-comfortable/)
    }
    await user.tab()
    expect(buttons).toContain(document.activeElement)
    // Enter on a focused button works like a click.
    await user.keyboard('{Enter}')
    expect(document.querySelector('[data-activity-view]')).not.toBeNull()
  })
})
