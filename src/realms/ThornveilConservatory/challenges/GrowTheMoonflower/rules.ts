import { SOILS, WATERS } from '../../content/science'
import type { NeedId, SoilId, WaterId } from '../../content/science'
import type { MoonflowerSet } from './content'

// Grow the Moonflower rules (design §6.10). Pure, so they are tested without a browser.

export const ROUND_KINDS = ['soil', 'water', 'light', 'care'] as const
export type MoonflowerRound = (typeof ROUND_KINDS)[number]

/** Rounds 1–4 are soil, water, light and the care check, in that order. */
export function roundKind(round: number): MoonflowerRound {
  return ROUND_KINDS[Math.min(Math.max(round, 0), ROUND_KINDS.length - 1)]
}

/** The five growth states: seed, sprout, two leaves, tall and leaning, glowing bud. */
export const GROWTH_STATES = 5
export type GrowthState = 0 | 1 | 2 | 3 | 4

/**
 * The plant's state in a round: the rounds already done, plus this one once it fits. It depends
 * only on progress, so a "not yet" can never make the plant smaller: no plant ever dies.
 */
export function growthState(round: number, fitted: boolean): GrowthState {
  const s = Math.min(Math.max(round + (fitted ? 1 : 0), 0), GROWTH_STATES - 1)
  return s as GrowthState
}

export const soilSuits = (id: SoilId): boolean => SOILS[id].suits
export const waterSuits = (id: WaterId): boolean => WATERS[id].suits
export const careFits = (set: MoonflowerSet, need: NeedId): boolean => need === set.missing

/** The moon mirror turns in five steps (design §6.10 accessibility). */
export const MIRROR_STEPS = 5
export function turnMirror(step: number, by: -1 | 1): number {
  return Math.min(MIRROR_STEPS - 1, Math.max(0, step + by))
}
export const beamOnLeaves = (set: MoonflowerSet, step: number): boolean => step === set.mirrorTarget

/** Where the beam lands across the bed (0 = far left, 1 = far right) for a mirror step. */
export function beamLanding(step: number): number {
  return 0.1 + (Math.min(Math.max(step, 0), MIRROR_STEPS - 1) / (MIRROR_STEPS - 1)) * 0.8
}

/** The plant leans toward the beam: degrees, positive leans right, at most 16. */
export function leanToward(step: number, plantAt = 0.5): number {
  return Math.max(-16, Math.min(16, (beamLanding(step) - plantAt) * 40))
}

/** Which way the mirror should turn to reach the leaves, or 0 when it is there. */
export function mirrorDirection(set: MoonflowerSet, step: number): -1 | 0 | 1 {
  return step === set.mirrorTarget ? 0 : step < set.mirrorTarget ? 1 : -1
}

/** Round 4: each need's light, 1 lit, 0.5 half-lit (tier 3), 0 dim. */
export function needLevels(set: MoonflowerSet): Record<NeedId, 0 | 0.5 | 1> {
  const dim = set.subtle ? 0.5 : 0
  return {
    soil: set.missing === 'soil' ? dim : 1,
    water: set.missing === 'water' ? dim : 1,
    light: set.missing === 'light' ? dim : 1,
  }
}

/** Hint step 3: up to two choices that do not suit leave the board (design §6.10). */
export function strayChoices<T>(options: readonly T[], suits: (o: T) => boolean, removed: readonly T[] = []): T[] {
  return options.filter((o) => !suits(o) && !removed.includes(o)).slice(0, 2)
}
