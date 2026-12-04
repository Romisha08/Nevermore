import { seededRandom } from '@core/realm/performance'

import type { Story } from './content'

// Pure rules for the Broken Storybook (design §6.6).

/** Every order the story accepts, the authored one first. */
export function acceptedOrders(story: Story): readonly (readonly string[])[] {
  return [story.pages.map((p) => p.id), ...(story.alsoAccepts ?? [])]
}

/**
 * The read-through check: the index of the first page that does not fit the
 * story, given the pages before it, or -1 if the whole story flows. Empty
 * slots count as not fitting.
 */
export function firstMisfit(story: Story, placed: readonly (string | null)[]): number {
  let candidates = acceptedOrders(story)
  for (let i = 0; i < story.pages.length; i++) {
    const id = placed[i] ?? null
    candidates = candidates.filter((order) => order[i] === id)
    if (id === null || candidates.length === 0) return i
  }
  return -1
}

/** The page that fits next after the pages already right (for "Show me how" and hint step 3). */
export function nextCorrectPage(story: Story, placed: readonly (string | null)[], upTo: number): string | undefined {
  const order = acceptedOrders(story).find((o) => o.slice(0, upTo).every((id, i) => placed[i] === id))
  return order?.[upTo]
}

/** The loose pages, shuffled by the round's seed, never already in story order. */
export function shuffledPages(story: Story, seed: number): string[] {
  const ids = story.pages.map((p) => p.id)
  const random = seededRandom(seed)
  const out = [...ids]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  if (out.every((id, i) => id === ids[i])) out.push(out.shift() as string)
  return out
}
