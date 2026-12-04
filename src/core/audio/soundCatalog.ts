import type { SfxEvent } from "@core/types/audio";

/**
 * Sound catalog — the single source of truth for all SFX file paths.
 * Components and hooks reference sounds by SfxEvent name, never by raw path.
 * To rename, reorganize or change the format of an audio file, update only
 * this file (looping scene audio lives in each scene's *.audio.ts config).
 *
 * Spec 02 entries point at generated placeholder WAVs
 * (scripts/generate-placeholder-audio.mjs). Final assets replace them at the
 * same path. Entries still ending in .mp3 have no file yet; the audio manager
 * handles missing files silently (Howler onloaderror).
 */
export const soundCatalog: Record<SfxEvent, string> = {
  // UI interactions
  "ui.button-click": "/audio/sfx/ui/button-click.wav",
  "ui.button-hover": "/audio/sfx/ui/button-hover.mp3",
  "ui.realm-select": "/audio/sfx/ui/realm-select.wav",
  "ui.realm-enter": "/audio/sfx/ui/realm-enter.wav",
  "ui.modal-open": "/audio/sfx/ui/modal-open.mp3",
  "ui.modal-close": "/audio/sfx/ui/modal-close.mp3",

  // Challenge feedback (Spec 04: WAV placeholders)
  "feedback.challenge-complete": "/audio/sfx/feedback/challenge-complete.wav",
  "feedback.correct-answer": "/audio/sfx/feedback/correct-answer.wav",
  "feedback.incorrect-answer": "/audio/sfx/feedback/incorrect-answer.wav",
  "feedback.encouragement": "/audio/sfx/feedback/encouragement.wav",

  // Opening atmosphere
  "opening.thunder-distant": "/audio/opening/thunder-distant.wav",
  "opening.wind-soft": "/audio/opening/wind-soft.mp3",
  "opening.page-turn": "/audio/opening/page-turn.mp3",
  "opening.door-open": "/audio/opening/door-open.wav",
  "opening.title-reveal": "/audio/opening/title-reveal.wav",

  // Characters
  "character.morrow-speak": "/audio/sfx/characters/morrow-chime.wav",

  // Story milestones
  "ui.begin-adventure": "/audio/sfx/ui/begin-adventure.wav",
  // Spec 04: shared realm interactions (design §9.1)
  "realm.pick": "/audio/sfx/realm/pick.wav",
  "realm.place": "/audio/sfx/realm/place.wav",
  "realm.hint": "/audio/sfx/realm/hint.wav",
  "realm.reveal": "/audio/sfx/realm/reveal.wav",
  "realm.finale": "/audio/sfx/realm/finale.wav",
  "realm.note-1": "/audio/sfx/realm/note-1.wav",
  "realm.note-2": "/audio/sfx/realm/note-2.wav",
  "realm.note-3": "/audio/sfx/realm/note-3.wav",
  "realm.note-4": "/audio/sfx/realm/note-4.wav",
  "realm.note-5": "/audio/sfx/realm/note-5.wav",
  // Spec 04: one flavour cue per realm
  "realm.wilds.grow": "/audio/sfx/realm/wilds-grow.wav",
  "realm.athenaeum.page": "/audio/sfx/realm/athenaeum-page.wav",
  "realm.crypt.gear-lock": "/audio/sfx/realm/crypt-gear-lock.wav",
  "realm.conservatory.water": "/audio/sfx/realm/conservatory-water.wav",
  "realm.atelier.snap": "/audio/sfx/realm/atelier-snap.wav",
  "realm.hearth.glow": "/audio/sfx/realm/hearth-glow.wav",
  // Spec 04 PA1: the Peculiar Atelier entrance cues (design §5.5.1)
  "realm.atelier.chuckle": "/audio/sfx/realm/atelier-chuckle.wav",
  "realm.atelier.bristle": "/audio/sfx/realm/atelier-bristle.wav",
  "realm.atelier.splash": "/audio/sfx/realm/atelier-splash.wav",
  "realm.atelier.drip": "/audio/sfx/realm/atelier-drip.wav",
};
