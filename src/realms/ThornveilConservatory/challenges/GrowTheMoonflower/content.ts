import type { ContentItem, ContentPool } from '@core/realm/contentPicker'

import type { NeedId, SoilId, WaterId } from '../../content/science'

// Grow the Moonflower sets (design §6.10). One set carries all four rounds: the grounds to try
// (round 1), the water amounts (round 2), the moon mirror (round 3) and the dim need (round 4).
// Tier 1: options differ greatly. Tier 2: one plausible near-fit (wet mud; a sprinkle or a splash
// beside the cup). Tier 3: more grounds, a longer mirror turn, and the round-4 need only half-lit.
// Six sets per tier. Not yet checked by an educator (REQ-R19).

export interface MoonflowerSet extends ContentItem {
  /** Round 1, in display order. Exactly one suits (rich soil). */
  soils: readonly SoilId[]
  /** Round 2, in display order. Exactly one suits (a cup). */
  waters: readonly WaterId[]
  /** Round 3: the mirror's first step and the step that brings the beam onto the leaves (0–4). */
  mirrorStart: number
  mirrorTarget: number
  /** Round 4: the need that is dim. */
  missing: NeedId
  /** Round 4: the dim need is only half-lit (tier 3). */
  subtle: boolean
}

const BIG: readonly WaterId[] = ['drop', 'cup', 'bucket']
const NEAR: readonly WaterId[] = ['sprinkle', 'cup', 'splash']

export const MOONFLOWER_SETS: ContentPool<MoonflowerSet> = {
  1: [
    { id: 'm1-a', soils: ['pebbles', 'rich-soil', 'sand'], waters: BIG, mirrorStart: 1, mirrorTarget: 2, missing: 'water', subtle: false },
    { id: 'm1-b', soils: ['rich-soil', 'gravel', 'pebbles'], waters: ['bucket', 'drop', 'cup'], mirrorStart: 3, mirrorTarget: 2, missing: 'light', subtle: false },
    { id: 'm1-c', soils: ['sand', 'pebbles', 'rich-soil'], waters: ['cup', 'bucket', 'drop'], mirrorStart: 0, mirrorTarget: 1, missing: 'soil', subtle: false },
    { id: 'm1-d', soils: ['gravel', 'rich-soil', 'sand'], waters: BIG, mirrorStart: 4, mirrorTarget: 3, missing: 'water', subtle: false },
    { id: 'm1-e', soils: ['rich-soil', 'sand', 'gravel'], waters: ['drop', 'bucket', 'cup'], mirrorStart: 2, mirrorTarget: 1, missing: 'light', subtle: false },
    { id: 'm1-f', soils: ['pebbles', 'gravel', 'rich-soil'], waters: ['cup', 'drop', 'bucket'], mirrorStart: 2, mirrorTarget: 3, missing: 'soil', subtle: false },
  ],
  2: [
    { id: 'm2-a', soils: ['wet-mud', 'rich-soil', 'sand', 'pebbles'], waters: NEAR, mirrorStart: 0, mirrorTarget: 2, missing: 'light', subtle: false },
    { id: 'm2-b', soils: ['sand', 'wet-mud', 'gravel', 'rich-soil'], waters: ['splash', 'cup', 'sprinkle'], mirrorStart: 4, mirrorTarget: 2, missing: 'soil', subtle: false },
    { id: 'm2-c', soils: ['rich-soil', 'pebbles', 'wet-mud', 'dry-clay'], waters: ['cup', 'splash', 'sprinkle'], mirrorStart: 1, mirrorTarget: 3, missing: 'water', subtle: false },
    { id: 'm2-d', soils: ['dry-clay', 'wet-mud', 'rich-soil', 'gravel'], waters: NEAR, mirrorStart: 3, mirrorTarget: 1, missing: 'light', subtle: false },
    { id: 'm2-e', soils: ['wet-mud', 'sand', 'pebbles', 'rich-soil'], waters: ['sprinkle', 'splash', 'cup'], mirrorStart: 2, mirrorTarget: 0, missing: 'water', subtle: false },
    { id: 'm2-f', soils: ['gravel', 'rich-soil', 'dry-clay', 'wet-mud'], waters: ['cup', 'sprinkle', 'splash'], mirrorStart: 2, mirrorTarget: 4, missing: 'soil', subtle: false },
  ],
  3: [
    { id: 'm3-a', soils: ['wet-mud', 'dry-clay', 'rich-soil', 'sand', 'gravel'], waters: NEAR, mirrorStart: 0, mirrorTarget: 3, missing: 'light', subtle: true },
    { id: 'm3-b', soils: ['dry-clay', 'wet-mud', 'pebbles', 'sand', 'rich-soil'], waters: ['splash', 'sprinkle', 'cup'], mirrorStart: 4, mirrorTarget: 0, missing: 'water', subtle: true },
    { id: 'm3-c', soils: ['rich-soil', 'wet-mud', 'gravel', 'dry-clay', 'pebbles'], waters: ['cup', 'splash', 'sprinkle'], mirrorStart: 1, mirrorTarget: 4, missing: 'soil', subtle: true },
    { id: 'm3-d', soils: ['sand', 'rich-soil', 'wet-mud', 'pebbles', 'dry-clay'], waters: NEAR, mirrorStart: 4, mirrorTarget: 1, missing: 'light', subtle: true },
    { id: 'm3-e', soils: ['gravel', 'dry-clay', 'sand', 'rich-soil', 'wet-mud'], waters: ['sprinkle', 'splash', 'cup'], mirrorStart: 0, mirrorTarget: 4, missing: 'water', subtle: true },
    { id: 'm3-f', soils: ['wet-mud', 'pebbles', 'rich-soil', 'gravel', 'dry-clay'], waters: ['splash', 'cup', 'sprinkle'], mirrorStart: 3, mirrorTarget: 0, missing: 'soil', subtle: true },
  ],
}
