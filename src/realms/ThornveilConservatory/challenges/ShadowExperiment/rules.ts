// The Shadow Experiment's shadow geometry and rules (design §6.12, task 5.8). A deliberately simple
// model, pure and tested:
// - closer to the lamp: a bigger, softer shadow; closer to the wall: a smaller, sharper one;
// - a higher lamp: a shorter shadow; a lower lamp: a longer one that leans away.

export const RAIL_STOPS = 5
export const LAMP_NOTCHES = 3
export const TURNS = 4

export type ShadowObject = 'star' | 'tree' | 'bird' | 'teapot' | 'hat'
export const SHELF: readonly ShadowObject[] = ['star', 'tree', 'bird', 'teapot', 'hat']

export interface ShadowState {
  object: ShadowObject
  /** Quarter turns, 0–3. */
  turn: number
  /** Rail stop, 0 (next to the lamp) to 4 (next to the wall). */
  stop: number
  /** Lamp notch, 0 (low) to 2 (high). */
  lamp: number
}

/** The wall stands one step beyond the last rail stop; the lamp is at 0. */
const WALL = RAIL_STOPS + 1

/** Shadow size relative to the object: lamp-to-wall over lamp-to-object (similar triangles). */
export function shadowScale(stop: number): number {
  return WALL / (clampStop(stop) + 1)
}

/** How blurred the shadow's edge is: the gap to the wall over the gap to the lamp. */
export function shadowSoftness(stop: number): number {
  const d = clampStop(stop) + 1
  return (WALL - d) / d
}

/** Vertical stretch: a lower lamp casts a longer shadow, a higher lamp a shorter one. */
export function shadowStretch(lamp: number): number {
  return [1.45, 1.2, 1][clampLamp(lamp)]
}

/** Degrees the shadow leans away from the lamp: more for a lower lamp, none for the highest. */
export function shadowLean(lamp: number): number {
  return [14, 6, 0][clampLamp(lamp)]
}

export interface Shadow {
  scale: number
  softness: number
  stretch: number
  lean: number
  object: ShadowObject
  turn: number
}

export function shadowOf(s: ShadowState): Shadow {
  return { scale: shadowScale(s.stop), softness: shadowSoftness(s.stop), stretch: shadowStretch(s.lamp), lean: shadowLean(s.lamp), object: s.object, turn: ((s.turn % TURNS) + TURNS) % TURNS }
}

/**
 * The size tolerance. "Within one rail stop" (design §6.12) is read as: the object stands at the
 * target's stop. Each neighbouring stop already casts a clearly different size, and a ±1 tolerance
 * would accept three of the five stops at tier 1.
 */
export const SIZE_TOLERANCE_STOPS = 0

export type ShadowCompare = 'match' | 'shape' | 'bigger' | 'smaller' | 'lamp'

/** How the live shadow differs from the target outline, checked shape first, then size, then lamp. */
export function compareShadow(s: ShadowState, target: ShadowState): ShadowCompare {
  const a = shadowOf(s)
  const b = shadowOf(target)
  if (a.object !== b.object || a.turn !== b.turn) return 'shape'
  if (Math.abs(s.stop - target.stop) > SIZE_TOLERANCE_STOPS) return s.stop < target.stop ? 'bigger' : 'smaller'
  if (s.lamp !== target.lamp) return 'lamp'
  return 'match'
}

export const matches = (s: ShadowState, target: ShadowState): boolean => compareShadow(s, target) === 'match'

/** Which way to slide toward the target: -1 toward the lamp, 1 toward the wall, 0 at the stop. */
export function slideDirection(s: ShadowState, target: ShadowState): -1 | 0 | 1 {
  return s.stop === target.stop ? 0 : s.stop < target.stop ? 1 : -1
}

export function slide(s: ShadowState, by: -1 | 1): ShadowState {
  return { ...s, stop: clampStop(s.stop + by) }
}
export function moveLamp(s: ShadowState, by: -1 | 1): ShadowState {
  return { ...s, lamp: clampLamp(s.lamp + by) }
}
/** The `L` key: the lamp steps up a notch, then back to the lowest. */
export function cycleLamp(s: ShadowState): ShadowState {
  return { ...s, lamp: (s.lamp + 1) % LAMP_NOTCHES }
}
export function turnObject(s: ShadowState): ShadowState {
  return { ...s, turn: (s.turn + 1) % TURNS }
}

function clampStop(stop: number): number {
  return Math.min(RAIL_STOPS - 1, Math.max(0, Math.round(stop)))
}
function clampLamp(lamp: number): number {
  return Math.min(LAMP_NOTCHES - 1, Math.max(0, Math.round(lamp)))
}
