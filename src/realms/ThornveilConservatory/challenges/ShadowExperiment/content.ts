import type { ContentItem, ContentPool } from '@core/realm/contentPicker'

import type { ShadowState } from './rules'

// The Shadow Experiment targets (design §6.12). Tier 1: match the outline's size by sliding.
// Tier 2: match its shape by choosing and turning an object (the object already stands at the
// right stop). Tier 3: move the lamp and the object to place the shadow on the target (on the
// flower painted on the linen). Six targets per tier. Not yet checked by an educator (REQ-R19).

export interface ShadowTarget extends ContentItem {
  start: ShadowState
  target: ShadowState
}

const s = (object: ShadowState['object'], turn: number, stop: number, lamp: number): ShadowState => ({ object, turn, stop, lamp })

export const SHADOW_TARGETS: ContentPool<ShadowTarget> = {
  1: [
    { id: 's1-a', start: s('star', 0, 4, 1), target: s('star', 0, 1, 1) },
    { id: 's1-b', start: s('tree', 0, 0, 1), target: s('tree', 0, 3, 1) },
    { id: 's1-c', start: s('bird', 0, 2, 1), target: s('bird', 0, 0, 1) },
    { id: 's1-d', start: s('teapot', 0, 1, 1), target: s('teapot', 0, 4, 1) },
    { id: 's1-e', start: s('hat', 0, 3, 1), target: s('hat', 0, 1, 1) },
    { id: 's1-f', start: s('star', 0, 0, 1), target: s('star', 0, 2, 1) },
  ],
  2: [
    { id: 's2-a', start: s('star', 0, 2, 1), target: s('teapot', 1, 2, 1) },
    { id: 's2-b', start: s('hat', 0, 1, 1), target: s('hat', 2, 1, 1) },
    { id: 's2-c', start: s('tree', 0, 2, 1), target: s('bird', 3, 2, 1) },
    { id: 's2-d', start: s('bird', 0, 1, 1), target: s('tree', 2, 1, 1) },
    { id: 's2-e', start: s('teapot', 0, 2, 1), target: s('teapot', 3, 2, 1) },
    { id: 's2-f', start: s('hat', 0, 1, 1), target: s('star', 1, 1, 1) },
  ],
  3: [
    { id: 's3-a', start: s('tree', 0, 0, 2), target: s('tree', 0, 2, 0) },
    { id: 's3-b', start: s('bird', 0, 3, 0), target: s('bird', 0, 1, 2) },
    { id: 's3-c', start: s('star', 0, 4, 1), target: s('star', 0, 2, 0) },
    { id: 's3-d', start: s('teapot', 0, 1, 0), target: s('teapot', 0, 3, 2) },
    { id: 's3-e', start: s('hat', 0, 2, 2), target: s('hat', 0, 0, 1) },
    { id: 's3-f', start: s('tree', 0, 3, 1), target: s('tree', 0, 1, 0) },
  ],
}
