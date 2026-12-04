import type { Soundscape } from "@core/types/audio";
import type { RealmConfig } from "@core/types/realm";

import type { RestorationLevel } from "./types";

// ═══════════════════════════════════════════════════════════════════════════
// A realm's soundscape (design §9.1). One music loop, the two configured
// ambience layers, and an optional third "restored" layer on channel 2 from
// restoration level 2 (REQ-R07-02). The object for a given realm and level
// band is cached, so the claim is not renewed on every render and the music
// never restarts: only channel 2 changes when the world wakes.
// ═══════════════════════════════════════════════════════════════════════════

/** The level from which the restored layer plays (the finale level, D2). */
export const RESTORED_FROM_LEVEL = 2;

/**
 * A realm keeps one quiet continuous bed under its music, so nothing steady
 * competes with narration or gameplay sounds. The bed plays at this share of
 * the ambience volume (child-safety: SFX stay at or above ambient level).
 */
export const REALM_AMBIENCE_GAIN = 0.45;
export const REALM_MAX_BEDS = 1;

const cache = new Map<string, Soundscape>();

export function soundscapeFor(
  config: Pick<RealmConfig, "id" | "audio">,
  level: RestorationLevel,
  restoredAmbience?: string,
): Soundscape {
  const restored =
    level >= RESTORED_FROM_LEVEL && restoredAmbience ? restoredAmbience : null;
  const beds = config.audio.ambienceLayers.slice(0, REALM_MAX_BEDS);
  const key = [
    config.id,
    config.audio.musicTrack,
    ...beds,
    restored ?? "",
  ].join("|");
  let scape = cache.get(key);
  if (!scape) {
    scape = {
      id: `realm:${config.id}${restored ? ":restored" : ""}`,
      music: config.audio.musicTrack,
      ambience: restored ? [...beds, restored] : beds,
      ambienceGain: REALM_AMBIENCE_GAIN,
    };
    cache.set(key, scape);
  }
  return scape;
}
