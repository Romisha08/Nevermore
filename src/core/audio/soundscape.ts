import type { Soundscape } from "@core/types/audio";

import { audioManager } from "./audioManager";

/**
 * Scene soundscapes (design §5.3).
 *
 * A scene claims its soundscape on mount and releases it on unmount. Claims
 * return a token; a release only silences audio if no newer claim exists.
 *
 * Release is deferred by one task. When a route changes, the old scene's
 * cleanup runs before the new scene's effects in the same commit, so by the
 * time the deferred check runs the new scene has claimed its soundscape and
 * the release does nothing: the result is a seamless crossfade. If nothing
 * claims (for example a stub route), the release fades everything to silence.
 * The same mechanism makes React StrictMode's dev double mount harmless.
 */

const AMBIENCE_CHANNELS = 3;

export const DEFAULT_SOUNDSCAPE_FADE_MS = 1500;

const SILENCE: Soundscape = { id: "silence", music: null, ambience: [] };

/** The ambience level of the soundscape applied last. */
let lastGain = 1;
let generation = 0;
let pending: { soundscape: Soundscape; fadeMs: number } | null = null;
let stopWaitingForUnlock: (() => void) | null = null;

function apply(next: Soundscape, fadeMs: number): void {
  const current = audioManager.getState();

  // Music: leave an already-playing track alone so remounts never restart it.
  if (next.music === null) {
    if (current.musicPath !== null) audioManager.stopMusic(fadeMs);
  } else if (current.musicPath !== next.music) {
    audioManager.crossfade(next.music, fadeMs);
  }

  // Ambience: only channels whose path or level changes are touched.
  const gain = next.ambienceGain ?? 1;
  const appliedGain = lastGain;
  lastGain = gain;
  for (let channel = 0; channel < AMBIENCE_CHANNELS; channel++) {
    const wanted =
      channel < next.ambience.length ? next.ambience[channel] : null;
    const playing = current.ambiencePaths[channel];
    if (wanted === playing && (wanted === null || gain === appliedGain))
      continue;
    if (playing !== null) audioManager.stopAmbience(channel, fadeMs);
    if (wanted === null) continue;
    // Scenes without their own level call the manager exactly as before.
    if (next.ambienceGain === undefined)
      audioManager.playAmbience(wanted, channel, fadeMs);
    else audioManager.playAmbience(wanted, channel, fadeMs, gain);
  }
}

function waitForUnlock(): void {
  if (stopWaitingForUnlock) return;
  stopWaitingForUnlock = audioManager.subscribe(() => {
    if (!audioManager.isUnlocked() || !pending) return;
    const { soundscape, fadeMs } = pending;
    pending = null;
    stopWaitingForUnlock?.();
    stopWaitingForUnlock = null;
    apply(soundscape, fadeMs);
  });
}

/**
 * Make `next` the active soundscape. Unchanged tracks keep playing; changed
 * tracks crossfade. While audio is locked, the soundscape is held and applied
 * when unlock() runs.
 * @returns a claim token for releaseSoundscape
 */
export function setSoundscape(
  next: Soundscape,
  fadeMs = DEFAULT_SOUNDSCAPE_FADE_MS,
): number {
  generation += 1;
  const token = generation;

  if (!audioManager.isUnlocked()) {
    pending = { soundscape: next, fadeMs };
    waitForUnlock();
    return token;
  }

  pending = null;
  apply(next, fadeMs);
  return token;
}

/**
 * Release a claim. After a deferred check, fades to silence only if `token`
 * is still the most recent claim.
 */
export function releaseSoundscape(
  token: number,
  fadeMs = DEFAULT_SOUNDSCAPE_FADE_MS,
): void {
  setTimeout(() => {
    if (token !== generation) return;
    pending = null;
    apply(SILENCE, fadeMs);
  }, 0);
}
