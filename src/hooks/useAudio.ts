import { useCallback, useEffect, useState } from "react";

import { audioManager } from "@core/audio/audioManager";
import type {
  AudioManagerInterface,
  SoundCategory,
  SfxEvent,
} from "@core/types/audio";

// ─── Reactive audio state snapshot ───────────────────────────────────────────

interface AudioState {
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  musicMuted: boolean;
  ambienceMuted: boolean;
  sfxMuted: boolean;
  globalMuted: boolean;
}

function getSnapshot(): AudioState {
  const s = audioManager.getState();
  return {
    musicVolume: s.musicVolume,
    ambienceVolume: s.ambienceVolume,
    sfxVolume: s.sfxVolume,
    musicMuted: s.musicMuted,
    ambienceMuted: s.ambienceMuted,
    sfxMuted: s.sfxMuted,
    globalMuted: s.globalMuted,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseAudioReturn extends AudioManagerInterface {
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  musicMuted: boolean;
  ambienceMuted: boolean;
  sfxMuted: boolean;
  globalMuted: boolean;
}

export function useAudio(): UseAudioReturn {
  const [audioState, setAudioState] = useState<AudioState>(getSnapshot);

  useEffect(() => {
    const unsubscribe = audioManager.subscribe(() => {
      setAudioState(getSnapshot());
    });
    return unsubscribe;
  }, []);

  // Stable references to manager methods.
  // Void-returning wrappers use block bodies (no-confusing-void-expression).
  const playMusic = useCallback((trackPath: string) => {
    audioManager.playMusic(trackPath);
  }, []);
  const stopMusic = useCallback((fadeMs?: number) => {
    audioManager.stopMusic(fadeMs);
  }, []);
  const playAmbience = useCallback(
    (layerPath: string, channel?: number, fadeInMs?: number) => {
      audioManager.playAmbience(layerPath, channel, fadeInMs);
    },
    [],
  );
  const stopAmbience = useCallback((channel?: number, fadeOutMs?: number) => {
    audioManager.stopAmbience(channel, fadeOutMs);
  }, []);
  const stopAllAmbience = useCallback(() => {
    audioManager.stopAllAmbience();
  }, []);
  const crossfade = useCallback((trackPath: string, durationMs?: number) => {
    audioManager.crossfade(trackPath, durationMs);
  }, []);
  const playSfx = useCallback((event: SfxEvent) => {
    audioManager.playSfx(event);
  }, []);
  const setVolume = useCallback((category: SoundCategory, volume: number) => {
    audioManager.setVolume(category, volume);
  }, []);
  const getVolume = useCallback(
    (category: SoundCategory) => audioManager.getVolume(category),
    [],
  );
  const toggleMute = useCallback(() => {
    audioManager.toggleMute();
  }, []);
  const isMuted = useCallback(() => audioManager.isMuted(), []);
  const setMusicMuted = useCallback((muted: boolean) => {
    audioManager.setMusicMuted(muted);
  }, []);
  const setAmbienceMuted = useCallback((muted: boolean) => {
    audioManager.setAmbienceMuted(muted);
  }, []);
  const setSfxMuted = useCallback((muted: boolean) => {
    audioManager.setSfxMuted(muted);
  }, []);
  const unlock = useCallback(() => {
    audioManager.unlock();
  }, []);
  const isUnlocked = useCallback(() => audioManager.isUnlocked(), []);

  return {
    ...audioState,
    playMusic,
    stopMusic,
    playAmbience,
    stopAmbience,
    stopAllAmbience,
    crossfade,
    playSfx,
    setVolume,
    getVolume,
    toggleMute,
    isMuted,
    setMusicMuted,
    setAmbienceMuted,
    setSfxMuted,
    unlock,
    isUnlocked,
  };
}
