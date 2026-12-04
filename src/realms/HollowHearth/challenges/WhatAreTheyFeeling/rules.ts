import type { Emotion } from '@ui/ExpressionRig'

import type { FeelingScene } from './content'

// What Are They Feeling? (design §6.16). Pure: a feeling "fits" when the moment supports it.
// More than one feeling can fit, and "I'm not sure" is always welcome.

export function isPlausible(scene: FeelingScene, feeling: Emotion): boolean {
  return scene.plausible[feeling] !== undefined
}

export function explanationFor(scene: FeelingScene, feeling: Emotion): string | null {
  return scene.plausible[feeling] ?? null
}

/** The tokens on offer: at hint step 3 the least likely one leaves (design §6.16). */
export function tokensAt(scene: FeelingScene, hintStep: number): readonly Emotion[] {
  return hintStep >= 3 ? scene.tokens.filter((t) => t !== scene.leastLikely) : scene.tokens
}

/** The feeling a "together" hint points at: the first one the moment supports. */
export function guidedFeeling(scene: FeelingScene): Emotion {
  const first = scene.tokens.find((t) => isPlausible(scene, t))
  return first ?? scene.tokens[0]
}

export type LookSpot = 'face' | 'body' | 'situation'
export const LOOK_SPOTS: readonly LookSpot[] = ['face', 'body', 'situation']
