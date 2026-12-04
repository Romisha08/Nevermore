// ─── Sound Categories ─────────────────────────────────────────────────────────

/** The three independently controllable audio channels */
export type SoundCategory = "music" | "ambience" | "sfx";

// ─── Named SFX Events ────────────────────────────────────────────────────────
// Every interaction sound has a canonical name.
// Actual file paths live in soundCatalog.ts — never use raw paths in components.

export type SfxEvent =
  // UI interactions
  | "ui.button-click"
  | "ui.button-hover"
  | "ui.realm-select"
  | "ui.realm-enter"
  | "ui.modal-open"
  | "ui.modal-close"
  // Challenge feedback
  | "feedback.challenge-complete"
  | "feedback.correct-answer"
  | "feedback.incorrect-answer"
  | "feedback.encouragement"
  // Opening atmosphere
  | "opening.thunder-distant"
  | "opening.wind-soft"
  | "opening.page-turn"
  | "opening.door-open"
  | "opening.title-reveal"
  // Characters
  | "character.morrow-speak"
  // Story milestones
  | "ui.begin-adventure"
  // Spec 04: shared realm interactions (design §9.1)
  | "realm.pick"
  | "realm.place"
  | "realm.hint"
  | "realm.reveal"
  | "realm.finale"
  | "realm.note-1"
  | "realm.note-2"
  | "realm.note-3"
  | "realm.note-4"
  | "realm.note-5"
  // Spec 04: one flavour cue per realm
  | "realm.wilds.grow"
  | "realm.athenaeum.page"
  | "realm.crypt.gear-lock"
  | "realm.conservatory.water"
  | "realm.atelier.snap"
  | "realm.hearth.glow"
  // Spec 04 PA1: the Peculiar Atelier entrance "The Living Brushes" (design §5.5.1)
  | "realm.atelier.chuckle"
  | "realm.atelier.bristle"
  | "realm.atelier.splash"
  | "realm.atelier.drip";

// ─── Soundscapes ──────────────────────────────────────────────────────────────

/**
 * A scene's full background sound: one looping music bed plus up to three
 * looping ambience layers. Paths live in scene audio config files only.
 */
export interface Soundscape {
  /** Stable identifier, for debugging and logs */
  id: string;
  /** Looping music path, or null for no music */
  music: string | null;
  /** 0–3 looping ambience paths; index = ambience channel */
  ambience: readonly string[];
  /**
   * Optional level of every ambience layer relative to the ambience volume
   * (0 to 1, default 1). Realms keep their bed well under the music.
   */
  ambienceGain?: number;
}

/**
 * One playing instance of a one-shot SFX (Spec 04 PA1, design §5.5.1). `stop()` ends that
 * instance at once, with no fade; calling it again, or after the sound ended, does nothing.
 */
export interface SfxHandle {
  stop: () => void;
}

// ─── Audio Manager Interface ──────────────────────────────────────────────────

export interface AudioManagerInterface {
  // ── Music ─────────────────────────────────────────────────────────────────
  /** Start a looping music track. Queues if audio not yet unlocked. */
  playMusic: (trackPath: string) => void;
  /** Stop and unload the current music track */
  stopMusic: (fadeMs?: number) => void;

  // ── Ambience ──────────────────────────────────────────────────────────────
  /**
   * Play a looping ambience layer on a channel (default: 0, max: 2).
   * @param fadeInMs - Fade in from silence over this many ms (default: 0, no fade)
   */
  playAmbience: (
    layerPath: string,
    channel?: number,
    fadeInMs?: number,
    gain?: number,
  ) => void;
  /**
   * Stop ambience on a specific channel.
   * @param fadeOutMs - Fade out over this many ms before unloading (default: 0)
   */
  stopAmbience: (channel?: number, fadeOutMs?: number) => void;
  /** Stop all three ambience channels */
  stopAllAmbience: () => void;

  // ── Crossfade ─────────────────────────────────────────────────────────────
  /**
   * Crossfade from the current music track to a new one: the old track fades
   * out while the new one fades in. With no current track this is a fade-in.
   * While audio is locked, the request is held and applied on unlock().
   * @param trackPath - Path to the new music track
   * @param durationMs - Crossfade duration in ms (default: 1500)
   */
  crossfade: (trackPath: string, durationMs?: number) => void;

  // ── SFX ───────────────────────────────────────────────────────────────────
  /** Play a one-shot sound effect by named event */
  playSfx: (event: SfxEvent) => void;

  // ── Volume ────────────────────────────────────────────────────────────────
  /** Set volume for a category (0.0–1.0, clamped) */
  setVolume: (category: SoundCategory, volume: number) => void;
  /** Get current volume for a category */
  getVolume: (category: SoundCategory) => number;

  // ── Mute ──────────────────────────────────────────────────────────────────
  /** Toggle global mute (silences all categories) */
  toggleMute: () => void;
  /** Whether all audio is globally muted */
  isMuted: () => boolean;
  /** Mute or unmute music independently */
  setMusicMuted: (muted: boolean) => void;
  /** Mute or unmute ambience independently */
  setAmbienceMuted: (muted: boolean) => void;
  /** Mute or unmute SFX independently */
  setSfxMuted: (muted: boolean) => void;

  // ── Autoplay ──────────────────────────────────────────────────────────────
  /**
   * Unlocks audio after first user interaction.
   * Call this on the first click/touch in the application.
   */
  unlock: () => void;
  /** Whether audio has been unlocked by user interaction */
  isUnlocked: () => boolean;
}
