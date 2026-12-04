import { seededRandom } from './performance'
import type { Tier } from './types'

// Seeded content picking (design §3.9). Deterministic for tests, and no item
// repeats within a run while unseen items remain.

export const MIN_ITEMS_PER_TIER = 6

export interface ContentItem {
  id: string
}

export type ContentPool<T extends ContentItem> = Readonly<Record<Tier, readonly T[]>>

export class ContentPoolError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ContentPoolError'
  }
}

/** Throws if any tier has fewer than 6 items or a repeated id. Call it in each activity's content test. */
export function assertPool<T extends ContentItem>(pool: ContentPool<T>, name: string): void {
  for (const tier of [1, 2, 3] as const) {
    const items = pool[tier]
    if (items.length < MIN_ITEMS_PER_TIER)
      throw new ContentPoolError(`${name}: tier ${tier} has ${items.length} items, needs ${MIN_ITEMS_PER_TIER}`)
    const ids = new Set(items.map((i) => i.id))
    if (ids.size !== items.length) throw new ContentPoolError(`${name}: tier ${tier} repeats an id`)
  }
}

/** FNV-1a, so a round's seed is stable across reloads and test runs. */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export function roundSeed(realmId: string, activityId: string, round: number, skips: number): number {
  return hashSeed(`${realmId}/${activityId}/${round}/${skips}`)
}

/** Pick an item of `tier` not in `seen`. Falls back to the whole tier only if all were seen. */
export function pickContent<T extends ContentItem>(
  pool: ContentPool<T>,
  tier: Tier,
  seed: number,
  seen: ReadonlySet<string>,
): T {
  const items = pool[tier]
  if (items.length === 0) throw new ContentPoolError(`tier ${tier} is empty`)
  const fresh = items.filter((i) => !seen.has(i.id))
  const from = fresh.length > 0 ? fresh : items
  const index = Math.floor(seededRandom(seed)() * from.length)
  return from[Math.min(index, from.length - 1)]
}
