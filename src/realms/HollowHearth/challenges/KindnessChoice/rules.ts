import type { KindnessProblem } from './content'

// The Kindness Choice (design §6.18). Pure. Any response counts and there is no best choice: a
// round is done once the child has listened to at least one friend and watched one response (two
// different ones at tier 3, where the first idea helps only a little).

export interface KindnessProgress {
  heard: readonly number[]
  /** Responses watched, by index, in order. */
  watched: readonly number[]
}

export const START: KindnessProgress = { heard: [], watched: [] }

export function responsesShown(p: KindnessProgress): boolean {
  return p.heard.length > 0
}

export function watchedNeeded(problem: KindnessProblem): number {
  return problem.needsTwo ? 2 : 1
}

export function kindnessDone(problem: KindnessProblem, p: KindnessProgress): boolean {
  return p.heard.length > 0 && new Set(p.watched).size >= watchedNeeded(problem)
}

/** True when the child should be invited to try another kind way (tier 3 after the first). */
export function asksForAnother(problem: KindnessProblem, p: KindnessProgress): boolean {
  return new Set(p.watched).size > 0 && !kindnessDone(problem, p)
}
