import { Howl } from "howler";

import type {
  AudioManagerInterface,
  SfxEvent,
  SfxHandle,
  SoundCategory,
} from "@core/types/audio";

import { soundCatalog } from "./soundCatalog";

// ─── Internal State ───────────────────────────────────────────────────────────

const AMBIENCE_CHANNELS = 3;
const DEFAULT_CROSSFADE_MS = 1500;

interface PendingMusic {
  path: string;
  /** 0 = start at full volume (playMusic); > 0 = fade in (crossfade) */
  fadeMs: number;
}

interface AudioManagerState {
  unlocked: boolean;
  pendingMusic: PendingMusic | null;
  musicHowl: Howl | null;
  /** Path of the current music track, or null. Used to avoid restarting a track. */
  musicPath: string | null;
  ambienceHowls: (Howl | null)[];
  /** Path playing on each ambience channel, or null. */
  ambiencePaths: (string | null)[];
  /** Level of each ambience channel relative to the ambience volume. */
  ambienceGains: number[];
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  musicMuted: boolean;
  ambienceMuted: boolean;
  sfxMuted: boolean;
  globalMuted: boolean;
}

const state: AudioManagerState = {
  unlocked: false,
  pendingMusic: null,
  musicHowl: null,
  musicPath: null,
  ambienceHowls: [null, null, null],
  ambiencePaths: [null, null, null],
  ambienceGains: [1, 1, 1],
  musicVolume: 0.7,
  ambienceVolume: 0.5,
  sfxVolume: 0.8,
  musicMuted: false,
  ambienceMuted: false,
  sfxMuted: false,
  globalMuted: false,
};

/**
 * Instances that are fading out before being unloaded. They are no longer the
 * "current" track of their channel, but must still respond to mute.
 */
const retiring = new Map<Howl, Exclude<SoundCategory, "sfx">>();

/** One Howl per SFX path, so repeat plays don't re-decode the file. */
const sfxCache = new Map<string, Howl>();

// Subscriber callbacks — called after any state mutation so useAudio can re-render
type StateListener = () => void;
const listeners = new Set<StateListener>();

function notifyListeners() {
  listeners.forEach((fn) => {
    fn();
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function effectiveMusicVolume(): number {
  if (state.globalMuted || state.musicMuted) return 0;
  return state.musicVolume;
}

function effectiveAmbienceVolume(gain = 1): number {
  if (state.globalMuted || state.ambienceMuted) return 0;
  return state.ambienceVolume * gain;
}

function effectiveSfxVolume(): number {
  if (state.globalMuted || state.sfxMuted) return 0;
  return state.sfxVolume;
}

function clampChannel(channel: number): number {
  return Math.min(Math.max(channel, 0), AMBIENCE_CHANNELS - 1);
}

function createLoop(path: string, volume: number, kind: string): Howl {
  return new Howl({
    src: [path],
    loop: true,
    volume,
    html5: false,
    onloaderror: (_id: number, err: unknown) => {
      console.warn(`[Audio] Failed to load ${kind}: ${path}`, err);
    },
    onplayerror: (_id: number, err: unknown) => {
      console.warn(`[Audio] Failed to play ${kind}: ${path}`, err);
    },
  });
}

/**
 * Fade an instance out and unload it. The instance is captured here, so the
 * timeout always stops this exact instance, never a track started later.
 */
function retire(
  howl: Howl,
  category: Exclude<SoundCategory, "sfx">,
  fadeMs: number,
): void {
  if (fadeMs <= 0) {
    howl.stop();
    howl.unload();
    return;
  }
  retiring.set(howl, category);
  howl.fade(howl.volume(), 0, fadeMs);
  setTimeout(() => {
    howl.stop();
    howl.unload();
    retiring.delete(howl);
  }, fadeMs);
}

// Apply the current effective ambience volume to every active ambience channel
function applyAmbienceVolume(): void {
  state.ambienceHowls.forEach((howl, channel) => {
    howl?.volume(effectiveAmbienceVolume(state.ambienceGains[channel]));
  });
}

/**
 * A fading-out instance whose category is now muted is silenced immediately.
 * Unmuting leaves an outgoing fade alone, so a retiring track never jumps
 * back to full volume just before it is unloaded.
 */
function applyMuteToRetiring(): void {
  for (const [howl, category] of retiring) {
    const target =
      category === "music" ? effectiveMusicVolume() : effectiveAmbienceVolume();
    if (target === 0) howl.volume(0);
  }
}

// ─── Autoplay Unlock ─────────────────────────────────────────────────────────

function handleFirstInteraction() {
  if (state.unlocked) return;
  state.unlocked = true;
  document.removeEventListener("click", handleFirstInteraction);
  document.removeEventListener("keydown", handleFirstInteraction);
  document.removeEventListener("touchstart", handleFirstInteraction);

  if (state.pendingMusic) {
    const { path, fadeMs } = state.pendingMusic;
    state.pendingMusic = null;
    if (fadeMs > 0) {
      audioManager.crossfade(path, fadeMs);
    } else {
      audioManager.playMusic(path);
    }
  }
  notifyListeners();
}

// Attach unlock listener immediately on module load
document.addEventListener("click", handleFirstInteraction, { once: false });
document.addEventListener("keydown", handleFirstInteraction, { once: false });
document.addEventListener("touchstart", handleFirstInteraction, {
  once: false,
});

// ─── Audio Manager Implementation ────────────────────────────────────────────

/** Returned while SFX is muted: nothing plays, so there is nothing to stop. */
const INERT_SFX_HANDLE: SfxHandle = Object.freeze({
  stop: () => undefined,
});

/** The cached Howl for an SFX event, created on first use, at the current SFX volume. */
function sfxHowl(event: SfxEvent): Howl {
  const path = soundCatalog[event];
  let howl = sfxCache.get(path);
  if (!howl) {
    howl = new Howl({
      src: [path],
      loop: false,
      volume: effectiveSfxVolume(),
      onloaderror: (_id: number, err: unknown) => {
        console.warn(`[Audio] Failed to load SFX "${event}": ${path}`, err);
      },
      onplayerror: (_id: number, err: unknown) => {
        console.warn(`[Audio] Failed to play SFX "${event}": ${path}`, err);
      },
    });
    sfxCache.set(path, howl);
  } else {
    howl.volume(effectiveSfxVolume());
  }
  return howl;
}

const audioManager: AudioManagerInterface & {
  subscribe: (listener: StateListener) => () => void;
  getState: () => Readonly<AudioManagerState>;
  /**
   * Plays a one-shot SFX exactly as `playSfx` does and returns a handle that stops this one
   * instance at once (Spec 04 PA1, design §5.5.1). Only the Peculiar Atelier entrance uses it;
   * it is deliberately not part of `AudioManagerInterface` or `useAudio`.
   */
  playSfxHandle: (event: SfxEvent) => SfxHandle;
} = {
  // ── Subscriptions (for useAudio hook and soundscapes) ─────────────────────
  subscribe(listener: StateListener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getState() {
    return state;
  },

  // ── Music ─────────────────────────────────────────────────────────────────
  playMusic(trackPath: string) {
    if (!state.unlocked) {
      state.pendingMusic = { path: trackPath, fadeMs: 0 };
      return;
    }

    if (state.musicHowl) retire(state.musicHowl, "music", 0);

    const howl = createLoop(trackPath, effectiveMusicVolume(), "music");
    howl.play();
    state.musicHowl = howl;
    state.musicPath = trackPath;
    notifyListeners();
  },

  stopMusic(fadeMs = 0) {
    state.pendingMusic = null;
    const howl = state.musicHowl;
    if (!howl) return;
    state.musicHowl = null;
    state.musicPath = null;
    retire(howl, "music", fadeMs);
    notifyListeners();
  },

  // ── Ambience ──────────────────────────────────────────────────────────────
  playAmbience(layerPath: string, channel = 0, fadeInMs = 0, gain = 1) {
    const idx = clampChannel(channel);
    const level = Math.min(1, Math.max(0, gain));
    const existing = state.ambienceHowls[idx];
    // A replaced layer fades out over the same time the new one fades in.
    if (existing) retire(existing, "ambience", fadeInMs);

    const target = effectiveAmbienceVolume(level);
    const howl = createLoop(layerPath, fadeInMs > 0 ? 0 : target, "ambience");

    if (state.unlocked) howl.play();
    if (fadeInMs > 0) howl.fade(0, target, fadeInMs);
    state.ambienceHowls[idx] = howl;
    state.ambiencePaths[idx] = layerPath;
    state.ambienceGains[idx] = level;
    notifyListeners();
  },

  stopAmbience(channel = 0, fadeOutMs = 0) {
    const idx = clampChannel(channel);
    const howl = state.ambienceHowls[idx];
    if (!howl) return;
    state.ambienceHowls[idx] = null;
    state.ambiencePaths[idx] = null;
    state.ambienceGains[idx] = 1;
    retire(howl, "ambience", fadeOutMs);
    notifyListeners();
  },

  stopAllAmbience() {
    state.ambienceHowls.forEach((howl, i) => {
      if (howl) {
        retire(howl, "ambience", 0);
        state.ambienceHowls[i] = null;
        state.ambiencePaths[i] = null;
        state.ambienceGains[i] = 1;
      }
    });
    notifyListeners();
  },

  // ── Crossfade ─────────────────────────────────────────────────────────────
  crossfade(trackPath: string, durationMs = DEFAULT_CROSSFADE_MS) {
    if (durationMs <= 0) {
      audioManager.playMusic(trackPath);
      return;
    }
    if (!state.unlocked) {
      state.pendingMusic = { path: trackPath, fadeMs: durationMs };
      return;
    }

    // Old and new fade at the same time; the old instance unloads after the fade.
    if (state.musicHowl) retire(state.musicHowl, "music", durationMs);

    const howl = createLoop(trackPath, 0, "music");
    howl.play();
    howl.fade(0, effectiveMusicVolume(), durationMs);
    state.musicHowl = howl;
    state.musicPath = trackPath;
    notifyListeners();
  },

  // ── SFX ───────────────────────────────────────────────────────────────────
  playSfx(event: SfxEvent) {
    if (state.globalMuted || state.sfxMuted) return;

    // Each play() starts a new sound id, so quick repeats can overlap.
    sfxHowl(event).play();
  },

  playSfxHandle(event: SfxEvent): SfxHandle {
    if (state.globalMuted || state.sfxMuted) return INERT_SFX_HANDLE;

    const howl = sfxHowl(event);
    // Howler gives every play() its own sound id, also while the file is still loading,
    // so stop(id) ends only this instance and leaves other plays of the same file alone.
    const id = howl.play();
    let stopped = false;
    return {
      stop() {
        if (stopped) return;
        stopped = true;
        howl.stop(id);
      },
    };
  },

  // ── Volume ────────────────────────────────────────────────────────────────
  setVolume(category: SoundCategory, volume: number) {
    const clamped = Math.min(1, Math.max(0, volume));
    if (category === "music") {
      state.musicVolume = clamped;
      state.musicHowl?.volume(effectiveMusicVolume());
    } else if (category === "ambience") {
      state.ambienceVolume = clamped;
      applyAmbienceVolume();
    } else {
      state.sfxVolume = clamped;
    }
    notifyListeners();
  },

  getVolume(category: SoundCategory) {
    if (category === "music") return state.musicVolume;
    if (category === "ambience") return state.ambienceVolume;
    return state.sfxVolume;
  },

  // ── Mute ──────────────────────────────────────────────────────────────────
  // Setting a live instance's volume also ends any fade in progress on it, so
  // a fade-in that is underway lands on the new (possibly muted) level.
  toggleMute() {
    state.globalMuted = !state.globalMuted;
    state.musicHowl?.volume(effectiveMusicVolume());
    applyAmbienceVolume();
    applyMuteToRetiring();
    notifyListeners();
  },

  isMuted() {
    return state.globalMuted;
  },

  setMusicMuted(muted: boolean) {
    state.musicMuted = muted;
    state.musicHowl?.volume(effectiveMusicVolume());
    applyMuteToRetiring();
    notifyListeners();
  },

  setAmbienceMuted(muted: boolean) {
    state.ambienceMuted = muted;
    applyAmbienceVolume();
    applyMuteToRetiring();
    notifyListeners();
  },

  setSfxMuted(muted: boolean) {
    state.sfxMuted = muted;
    notifyListeners();
  },

  // ── Autoplay ──────────────────────────────────────────────────────────────
  unlock() {
    handleFirstInteraction();
  },

  isUnlocked() {
    return state.unlocked;
  },
};

export { audioManager };
export type { StateListener };
