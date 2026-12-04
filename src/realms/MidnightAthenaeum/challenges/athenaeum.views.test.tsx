import { act, cleanup, fireEvent, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { pickContent } from '@core/realm/contentPicker'
import type { ActivityRun } from '@core/realm/types'

import { ATH_ACTIVITIES } from '../midnightAthenaeumSpec'
import BrokenStorybook, { READ_MS } from './BrokenStorybook/BrokenStorybook'
import { STORIES } from './BrokenStorybook/content'
import { LETTER_WORDS } from './LetterHunt/content'
import LetterHunt from './LetterHunt/LetterHunt'
import { blockIds, letterOfBlock, spareBlocks } from './LetterHunt/rules'
import { WORD_ROUNDS } from './WordsComeAlive/content'
import WordsComeAlive from './WordsComeAlive/WordsComeAlive'
import { fakeCharacter, fakeRun } from './viewKit'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const el = (selector: string) => {
  const found = document.querySelector<HTMLElement>(selector)
  if (!found) throw new Error(`missing ${selector}`)
  return found
}
const props = (run: ActivityRun, i: number) => ({ definition: ATH_ACTIVITIES[i], run, character: fakeCharacter(), announce: vi.fn(), demoRequest: 0, still: false })

describe('Letter Hunt view (design §6.4)', () => {
  it.each([1, 2, 3] as const)('tier %i: the word is mended with the keyboard alone', async (tier) => {
    const user = userEvent.setup()
    const run = fakeRun({ tier, seed: 7 })
    const item = pickContent(LETTER_WORDS, tier, 7, new Set())
    render(<LetterHunt {...props(run, 0)} />)
    expect(el('[data-activity-view]').dataset.word).toBe(item.id)
    expect(el('[data-book-picture] [role="img"]')).toHaveAccessibleName(`Picture of a ${item.picture}`)
    const used = new Set<string>()
    for (const g of item.gaps) {
      const block = blockIds(item).find((id) => !used.has(id) && letterOfBlock(item, id) === item.word[g])
      if (!block) throw new Error('no block')
      used.add(block)
      el(`[data-piece="${block}"]`).focus()
      await user.keyboard('{Enter}')
      el(`[data-drop-slot="letter-${String(g)}"]`).focus()
      await user.keyboard('{Enter}')
    }
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(run.notYet).not.toHaveBeenCalled()
  })

  it('a block that does not fit floats back and counts as "not yet"; blocks are named "Letter X"', async () => {
    const user = userEvent.setup()
    const run = fakeRun({ tier: 1, seed: 7 })
    const item = pickContent(LETTER_WORDS, 1, 7, new Set())
    render(<LetterHunt {...props(run, 0)} />)
    const spare = spareBlocks(item)[0]
    expect(el(`[data-piece="${spare}"]`)).toHaveAccessibleName(`Letter ${String(letterOfBlock(item, spare))}`)
    await user.click(el(`[data-piece="${spare}"]`))
    await user.click(el(`[data-drop-slot="letter-${String(item.gaps[0])}"]`))
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(el(`[data-piece="${spare}"]`)).toBeInTheDocument()
  })

  it('hint step 3 takes two spare blocks away, lights the gap and Quill points', () => {
    const run = fakeRun({ tier: 2, seed: 7, hintStep: 3 })
    const item = pickContent(LETTER_WORDS, 2, 7, new Set())
    const p = props(run, 0)
    render(<LetterHunt {...p} />)
    for (const id of spareBlocks(item).slice(0, 2)) expect(document.querySelector(`[data-piece="${id}"]`)).toBeNull()
    expect(document.querySelector('[data-highlight="true"]')).not.toBeNull()
    expect(p.character.react).toHaveBeenCalledWith('point')
  })
})

describe('Words Come Alive view (design §6.5)', () => {
  it.each([1, 2, 3] as const)('tier %i: moving the word to its picture wakes it', async (tier) => {
    const user = userEvent.setup()
    const run = fakeRun({ tier, seed: 3 })
    const round = pickContent(WORD_ROUNDS, tier, 3, new Set())
    render(<WordsComeAlive {...props(run, 1)} />)
    expect(el('[data-word]').textContent).toBe(round.word)
    expect(document.querySelectorAll('[data-case]')).toHaveLength(round.options.length)
    await user.click(el('[data-piece="ribbon"]'))
    expect(el('[data-piece="ribbon"]')).toHaveAttribute('aria-pressed', 'true')
    await user.click(el(`[data-case="${round.picture}"]`))
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(el(`[data-case="${round.picture}"]`)).toHaveAttribute('data-alive', 'true')
    expect(el('[data-alive-caption]').textContent).toBe(round.line)
  })

  it('a picture that is not the word sways "not me" and the ribbon comes back', async () => {
    const user = userEvent.setup()
    const run = fakeRun({ tier: 1, seed: 3 })
    const round = pickContent(WORD_ROUNDS, 1, 3, new Set())
    render(<WordsComeAlive {...props(run, 1)} />)
    const other = round.options.find((p) => p !== round.picture) ?? ''
    await user.click(el('[data-piece="ribbon"]'))
    await user.click(el(`[data-case="${other}"]`))
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(el('[data-piece="ribbon"]')).toHaveAttribute('aria-pressed', 'false')
    expect(el(`[data-case="${other}"]`)).toHaveAttribute('data-alive', 'false')
  })

  it('hint step 2 lights the first letter and the right picture; step 3 hides two others', () => {
    const round = pickContent(WORD_ROUNDS, 3, 3, new Set())
    render(<WordsComeAlive {...props(fakeRun({ tier: 3, seed: 3, hintStep: 3 }), 1)} />)
    expect(el(`[data-case="${round.picture}"]`)).toHaveAttribute('data-hint', 'true')
    expect(document.querySelectorAll('[data-case]')).toHaveLength(round.options.length - 2)
  })
})

describe('Broken Storybook view (design §6.6)', () => {
  const place = (pageId: string, slot: number) => {
    fireEvent.click(el(`[data-piece="${pageId}"]`))
    fireEvent.click(el(`[data-drop-slot="page-slot-${String(slot)}"]`))
  }
  const advance = async (ms: number) => {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms)
    })
  }

  it.each([1, 2, 3] as const)('tier %i: pages in story order are read through and the story flows', async (tier) => {
    vi.useFakeTimers()
    const run = fakeRun({ tier, seed: 11 })
    const story = pickContent(STORIES, tier, 11, new Set())
    render(<BrokenStorybook {...props(run, 2)} />)
    story.pages.forEach((p, i) => {
      place(p.id, i)
    })
    expect(el('[data-activity-view]').dataset.reading).toBe('0')
    // Each page schedules the next after React commits, so advance page by page.
    for (let i = 0; i < story.pages.length; i++) await advance(READ_MS + 10)
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(run.notYet).not.toHaveBeenCalled()
  })

  it('stops at the first page that does not fit; earlier pages stay and later ones go back to the pile', async () => {
    vi.useFakeTimers()
    const run = fakeRun({ tier: 2, seed: 11 })
    const story = pickContent(STORIES, 2, 11, new Set())
    render(<BrokenStorybook {...props(run, 2)} />)
    const [a, b, c, d] = story.pages.map((p) => p.id)
    place(a, 0)
    place(c, 1)
    place(b, 2)
    place(d, 3)
    await advance(READ_MS * 4)
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(el('[data-drop-slot="page-slot-0"]')).toHaveAttribute('data-locked', 'true')
    expect(el('[data-drop-slot="page-slot-1"]')).toHaveAttribute('data-misfit', 'true')
    expect(document.querySelectorAll('[data-page-pile] [data-piece]')).toHaveLength(3)
  })

  it('every page button is named by its text description', () => {
    const story = pickContent(STORIES, 1, 11, new Set())
    render(<BrokenStorybook {...props(fakeRun({ tier: 1, seed: 11 }), 2)} />)
    for (const p of story.pages) expect(el(`[data-piece="${p.id}"]`)).toHaveAccessibleName(`Page: ${p.caption}`)
  })
})
