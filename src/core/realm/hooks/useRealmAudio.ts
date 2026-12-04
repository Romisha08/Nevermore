import { useCallback } from "react";

import type { SfxEvent } from "@core/types/audio";
import { useAudio } from "@/hooks/useAudio";

/** One play per event type within this window (design §9.1). */
export const SFX_MIN_GAP_MS = 150;

// ─── Priority ────────────────────────────────────────────────────────────────
// Realm sounds never pile up. Each cue has a priority; while a cue is still
// sounding, any cue of lower priority is skipped instead of layered on top.
// Every cue also has a visual and a caption, so skipping one loses nothing.

const FINALE = 5;
const ACTIVITY_COMPLETE = 4;
/** What the child just did: picking, placing, a firefly note, a flavour cue. */
const INTERACTION = 3;
/** Praise and "not yet" tones, which follow an interaction. */
const FEEDBACK = 2;

export function priorityOf(event: SfxEvent): number {
  if (event === "realm.finale") return FINALE;
  if (event === "feedback.challenge-complete") return ACTIVITY_COMPLETE;
  if (event.startsWith("feedback.") || event === "realm.reveal")
    return FEEDBACK;
  return INTERACTION;
}

/** About how long each longer cue sounds (from the placeholder files). */
const SOUNDING_MS: Partial<Record<SfxEvent, number>> = {
  "realm.finale": 2600,
  "feedback.challenge-complete": 1400,
  "realm.reveal": 1800,
  "feedback.encouragement": 900,
  "feedback.correct-answer": 700,
  "feedback.incorrect-answer": 600,
};
const DEFAULT_SOUNDING_MS = 500;

interface Sounding {
  priority: number;
  until: number;
}

// Module state, shared by every screen, so leaving and re-entering an
// activity can never stack a second copy of a cue.
let sounding: Sounding[] = [];
const lastPlayed = new Map<SfxEvent, number>();

/** Decide whether a cue may play now, and record it if so. */
export function admitCue(event: SfxEvent, now: number): boolean {
  const before = lastPlayed.get(event);
  if (before !== undefined && now - before < SFX_MIN_GAP_MS) return false;
  sounding = sounding.filter((s) => s.until > now);
  const priority = priorityOf(event);
  if (sounding.some((s) => s.priority > priority)) return false;
  lastPlayed.set(event, now);
  sounding.push({
    priority,
    until: now + (SOUNDING_MS[event] ?? DEFAULT_SOUNDING_MS),
  });
  return true;
}

export function resetRealmAudioForTests(): void {
  sounding = [];
  lastPlayed.clear();
}

/**
 * Realm sound effects over the existing audio manager. Skips sounds while the
 * tab is hidden, rate-limits repeats and lets important cues win over softer
 * ones. It never changes a volume; mute is handled by the audio manager.
 */
export function useRealmAudio(): (event: SfxEvent) => void {
  const { playSfx } = useAudio();
  return useCallback(
    (event: SfxEvent) => {
      if (document.visibilityState === "hidden") return;
      if (!admitCue(event, performance.now())) return;
      playSfx(event);
    },
    [playSfx],
  );
}
