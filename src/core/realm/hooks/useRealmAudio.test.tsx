import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SFX_MIN_GAP_MS,
  admitCue,
  priorityOf,
  resetRealmAudioForTests,
  useRealmAudio,
} from "./useRealmAudio";

const playSfx = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/useAudio", () => ({ useAudio: () => ({ playSfx }) }));

let now = 10_000;
beforeEach(() => {
  resetRealmAudioForTests();
  playSfx.mockClear();
  now = 10_000;
  vi.spyOn(performance, "now").mockImplementation(() => now);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("realm sound priority", () => {
  it("ranks the finale, then completion, then what the child did, then feedback tones", () => {
    expect(priorityOf("realm.finale")).toBeGreaterThan(
      priorityOf("feedback.challenge-complete"),
    );
    expect(priorityOf("feedback.challenge-complete")).toBeGreaterThan(
      priorityOf("realm.place"),
    );
    expect(priorityOf("realm.place")).toBeGreaterThan(
      priorityOf("feedback.correct-answer"),
    );
    expect(priorityOf("realm.note-3")).toBe(priorityOf("realm.pick"));
  });

  it("skips a softer cue while a more important one is still sounding", () => {
    expect(admitCue("feedback.challenge-complete", now)).toBe(true);
    expect(admitCue("feedback.correct-answer", now + 10)).toBe(false);
    expect(admitCue("realm.place", now + 20)).toBe(false);
  });

  it("lets the softer cue play once the important one has ended", () => {
    admitCue("feedback.challenge-complete", now);
    expect(admitCue("feedback.correct-answer", now + 1500)).toBe(true);
  });

  it("an important cue always plays over a softer one", () => {
    admitCue("feedback.correct-answer", now);
    expect(admitCue("feedback.challenge-complete", now + 10)).toBe(true);
    expect(admitCue("realm.finale", now + 20)).toBe(true);
  });

  it("cues of the same priority may follow each other, like firefly notes", () => {
    expect(admitCue("realm.note-1", now)).toBe(true);
    expect(admitCue("realm.note-2", now + 200)).toBe(true);
  });

  it("rate-limits repeats of one cue", () => {
    expect(admitCue("realm.pick", now)).toBe(true);
    expect(admitCue("realm.pick", now + SFX_MIN_GAP_MS - 1)).toBe(false);
    expect(admitCue("realm.pick", now + SFX_MIN_GAP_MS)).toBe(true);
  });
});

describe("useRealmAudio", () => {
  it("plays through the audio manager, which applies mute", () => {
    const { result } = renderHook(() => useRealmAudio());
    result.current("realm.place");
    expect(playSfx).toHaveBeenCalledWith("realm.place");
  });

  it("is shared across screens: a remounted activity cannot double a cue", () => {
    const first = renderHook(() => useRealmAudio());
    first.result.current("feedback.challenge-complete");
    first.unmount();
    const second = renderHook(() => useRealmAudio());
    second.result.current("feedback.challenge-complete");
    second.result.current("feedback.correct-answer");
    expect(playSfx).toHaveBeenCalledTimes(1);
  });

  it("stays silent while the page is hidden", () => {
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    const { result } = renderHook(() => useRealmAudio());
    result.current("realm.finale");
    expect(playSfx).not.toHaveBeenCalled();
  });
});
