// How a key or pointer press is handled while The Awakening Lanterns plays (entrance spec §5.2,
// owner conditions B5 and B6). Pure, so every rule is tested without a browser. The entrance's
// own capture listeners apply it and stop every press from reaching the shell's "any key ends the
// entry" listener, so the entrance alone decides when it ends.

/** Stray presses in the first 0.8 s are ignored (a double tap, a press carried over from the Atlas). */
export const GRACE_MS = 800

export type PressAction =
  /** End the entrance now (after the 0.4 s hand-over). */
  | 'dismiss'
  /** Unlock browser audio and keep playing: the gesture never ends the entrance by accident. */
  | 'unlock'
  /** Keep playing and do nothing else. */
  | 'ignore'
  /** A press on the Skip control: its own click handler ends the entrance. */
  | 'skip-control'

export interface PressFacts {
  kind: 'key' | 'pointer'
  /** `KeyboardEvent.key`, for keys. */
  key?: string
  /** The press is on (or inside) the Skip button. */
  onSkip: boolean
  /** Milliseconds since the entrance mounted. */
  elapsedMs: number
  /** Browser audio is still locked (no gesture yet). */
  audioLocked: boolean
}

/** Keys that move focus or modify other keys. They never end the entrance, so Skip can be reached. */
const NEVER_DISMISS = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn', 'OS'])

export function decidePress(f: PressFacts): PressAction {
  if (f.onSkip) return 'skip-control'
  if (f.kind === 'key' && f.key === 'Escape') return 'dismiss'
  if (f.kind === 'key' && f.key !== undefined && NEVER_DISMISS.has(f.key)) return f.audioLocked ? 'unlock' : 'ignore'
  if (f.elapsedMs < GRACE_MS) return f.audioLocked ? 'unlock' : 'ignore'
  if (f.audioLocked) return 'unlock'
  return 'dismiss'
}
