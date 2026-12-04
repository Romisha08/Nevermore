import { StrictMode, createElement } from "react";
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Soundscape } from "@core/types/audio";

// A fake audio manager that records calls and tracks what is "playing".
const fake = vi.hoisted(() => {
  const listeners = new Set<() => void>();
  const state = {
    unlocked: true,
    musicPath: null as string | null,
    ambiencePaths: [null, null, null] as (string | null)[],
  };
  return {
    state,
    listeners,
    crossfade: vi.fn((path: string) => {
      state.musicPath = path;
    }),
    stopMusic: vi.fn(() => {
      state.musicPath = null;
    }),
    playAmbience: vi.fn((path: string, channel: number) => {
      state.ambiencePaths[channel] = path;
    }),
    stopAmbience: vi.fn((channel: number) => {
      state.ambiencePaths[channel] = null;
    }),
    getState: () => state,
    isUnlocked: () => state.unlocked,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    unlock: () => {
      state.unlocked = true;
      listeners.forEach((fn) => {
        fn();
      });
    },
  };
});

vi.mock("./audioManager", () => ({ audioManager: fake }));

import { useSoundscape } from "@/hooks/useSoundscape";

import { releaseSoundscape, setSoundscape } from "./soundscape";

const STORM: Soundscape = {
  id: "storm",
  music: "/storm-music.wav",
  ambience: ["/rain.wav", "/wind.wav"],
};
const HALL: Soundscape = {
  id: "hall",
  music: "/hall-music.wav",
  ambience: ["/rain.wav", "/hearth.wav"],
};

function Scene({
  soundscape,
  active,
}: {
  soundscape: Soundscape;
  active?: boolean;
}) {
  useSoundscape(soundscape, active === undefined ? {} : { active });
  return null;
}

beforeEach(() => {
  vi.useFakeTimers();
  fake.state.unlocked = true;
  fake.state.musicPath = null;
  fake.state.ambiencePaths = [null, null, null];
  fake.crossfade.mockClear();
  fake.stopMusic.mockClear();
  fake.playAmbience.mockClear();
  fake.stopAmbience.mockClear();
});

afterEach(() => {
  // Let any pending deferred release run, then silence, so tests stay isolated.
  vi.runAllTimers();
  vi.useRealTimers();
});

describe("soundscape", () => {
  it("does not restart music that is already playing", () => {
    setSoundscape(STORM);
    setSoundscape(STORM);
    expect(fake.crossfade).toHaveBeenCalledTimes(1);
    expect(fake.playAmbience).toHaveBeenCalledTimes(2);
  });

  it("changing one ambience path touches only that channel", () => {
    setSoundscape(STORM);
    fake.playAmbience.mockClear();

    setSoundscape(HALL);
    // Channel 0 (rain) is the same in both, so it is left alone.
    expect(fake.stopAmbience).toHaveBeenCalledTimes(1);
    expect(fake.stopAmbience).toHaveBeenCalledWith(1, 1500);
    expect(fake.playAmbience).toHaveBeenCalledTimes(1);
    expect(fake.playAmbience).toHaveBeenCalledWith("/hearth.wav", 1, 1500);
    expect(fake.crossfade).toHaveBeenLastCalledWith("/hall-music.wav", 1500);
  });

  it("ignores a deferred release when another scene claims in the same tick", () => {
    const oldToken = setSoundscape(STORM);
    releaseSoundscape(oldToken);
    setSoundscape(HALL);
    fake.stopMusic.mockClear();
    fake.stopAmbience.mockClear();

    vi.runAllTimers();
    expect(fake.stopMusic).not.toHaveBeenCalled();
    expect(fake.stopAmbience).not.toHaveBeenCalled();
    expect(fake.state.musicPath).toBe("/hall-music.wav");
  });

  it("fades everything to silence when the latest claim is released", () => {
    const token = setSoundscape(STORM);
    releaseSoundscape(token);

    // Deferred: nothing happens in the same tick.
    expect(fake.stopMusic).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(fake.stopMusic).toHaveBeenCalledWith(1500);
    expect(fake.stopAmbience).toHaveBeenCalledWith(0, 1500);
    expect(fake.stopAmbience).toHaveBeenCalledWith(1, 1500);
    expect(fake.state.musicPath).toBeNull();
    expect(fake.state.ambiencePaths).toEqual([null, null, null]);
  });

  it("holds a soundscape while locked and applies it on unlock()", () => {
    fake.state.unlocked = false;
    setSoundscape(STORM);
    expect(fake.crossfade).not.toHaveBeenCalled();
    expect(fake.playAmbience).not.toHaveBeenCalled();

    fake.unlock();
    expect(fake.crossfade).toHaveBeenCalledWith("/storm-music.wav", 1500);
    expect(fake.playAmbience).toHaveBeenCalledTimes(2);
  });

  describe("useSoundscape", () => {
    it("keeps sound playing through a StrictMode double mount", () => {
      render(
        createElement(
          StrictMode,
          null,
          createElement(Scene, { soundscape: STORM }),
        ),
      );
      act(() => {
        vi.runAllTimers();
      });

      expect(fake.crossfade).toHaveBeenCalledTimes(1);
      expect(fake.stopMusic).not.toHaveBeenCalled();
      expect(fake.state.musicPath).toBe("/storm-music.wav");
    });

    it("releases to silence on unmount when nothing else claims", () => {
      const { unmount } = render(createElement(Scene, { soundscape: STORM }));
      unmount();
      act(() => {
        vi.runAllTimers();
      });
      expect(fake.stopMusic).toHaveBeenCalledWith(1500);
    });

    it("claims nothing while inactive, and claims when activated", () => {
      const { rerender } = render(
        createElement(Scene, { soundscape: STORM, active: false }),
      );
      expect(fake.crossfade).not.toHaveBeenCalled();

      rerender(createElement(Scene, { soundscape: STORM, active: true }));
      expect(fake.crossfade).toHaveBeenCalledWith("/storm-music.wav", 1500);
    });
  });
});
