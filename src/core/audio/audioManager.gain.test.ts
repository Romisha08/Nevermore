import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Soundscape } from "@core/types/audio";

// Per-channel ambience level, and the soundscape not stacking a layer twice.
// Howler is replaced by a small recorder, as in audioManager.test.ts.
const { FakeHowl, created } = vi.hoisted(() => {
  class FakeHowlImpl {
    src: string;
    vol: number;
    stopped = false;
    play = vi.fn(() => 1);
    stop = vi.fn(() => {
      this.stopped = true;
    });
    unload = vi.fn();
    fade = vi.fn((_from: number, to: number) => {
      this.vol = to;
      return this;
    });
    volume = vi.fn((v?: number) => {
      if (v === undefined) return this.vol;
      this.vol = v;
      return this;
    });
    constructor(options: { src: string[]; volume?: number }) {
      this.src = options.src[0] ?? "";
      this.vol = options.volume ?? 1;
      createdList.push(this);
    }
  }
  const createdList: FakeHowlImpl[] = [];
  return { FakeHowl: FakeHowlImpl, created: createdList };
});

vi.mock("howler", () => ({ Howl: FakeHowl }));

const BED = "/audio/ambience/x/bed.wav";
const OTHER = "/audio/ambience/x/other.wav";

async function fresh() {
  const { audioManager } = await import("./audioManager");
  const soundscape = await import("./soundscape");
  audioManager.unlock();
  return { audioManager, ...soundscape };
}

const live = (src: string) =>
  created.filter((h) => h.src === src && !h.stopped);

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  created.length = 0;
});

afterEach(() => {
  vi.runAllTimers();
  vi.useRealTimers();
});

describe("ambience gain per channel", () => {
  it("plays a layer at its share of the ambience volume", async () => {
    const { audioManager } = await fresh();
    audioManager.playAmbience(BED, 0, 0, 0.45);
    audioManager.playAmbience(OTHER, 1);
    expect(live(BED)[0].vol).toBeCloseTo(0.5 * 0.45);
    expect(live(OTHER)[0].vol).toBeCloseTo(0.5);
    expect(audioManager.getState().ambienceGains).toEqual([0.45, 1, 1]);
  });

  it("keeps the share when the ambience volume changes", async () => {
    const { audioManager } = await fresh();
    audioManager.playAmbience(BED, 0, 0, 0.45);
    audioManager.setVolume("ambience", 0.8);
    expect(live(BED)[0].vol).toBeCloseTo(0.8 * 0.45);
  });

  it("silences on global and ambience mute, and comes back at the same share", async () => {
    const { audioManager } = await fresh();
    audioManager.playAmbience(BED, 0, 0, 0.45);
    const bed = live(BED)[0];
    audioManager.toggleMute();
    expect(bed.vol).toBe(0);
    audioManager.toggleMute();
    expect(bed.vol).toBeCloseTo(0.5 * 0.45);
    audioManager.setAmbienceMuted(true);
    expect(bed.vol).toBe(0);
    audioManager.setAmbienceMuted(false);
    expect(bed.vol).toBeCloseTo(0.5 * 0.45);
  });

  it("fades in to the reduced level, not the full one", async () => {
    const { audioManager } = await fresh();
    audioManager.playAmbience(BED, 0, 1500, 0.45);
    expect(live(BED)[0].fade).toHaveBeenCalledWith(0, 0.5 * 0.45, 1500);
  });

  it("clamps the gain and resets it when the channel stops", async () => {
    const { audioManager } = await fresh();
    audioManager.playAmbience(BED, 0, 0, 3);
    expect(audioManager.getState().ambienceGains[0]).toBe(1);
    audioManager.stopAmbience(0);
    expect(audioManager.getState().ambienceGains[0]).toBe(1);
    audioManager.playAmbience(BED, 1, 0, 0.3);
    audioManager.stopAllAmbience();
    expect(audioManager.getState().ambienceGains).toEqual([1, 1, 1]);
  });
});

describe("a realm soundscape never stacks its bed", () => {
  const REALM: Soundscape = {
    id: "realm:x",
    music: "/audio/music/x.wav",
    ambience: [BED],
    ambienceGain: 0.45,
  };

  it("claiming the same soundscape again leaves the playing bed alone", async () => {
    const { setSoundscape } = await fresh();
    setSoundscape(REALM);
    setSoundscape(REALM);
    vi.runAllTimers();
    expect(created.filter((h) => h.src === BED)).toHaveLength(1);
    expect(live("/audio/music/x.wav")).toHaveLength(1);
  });

  it("leaving and coming back (release, then a new claim) keeps one bed and one music track", async () => {
    const { setSoundscape, releaseSoundscape } = await fresh();
    const first = setSoundscape(REALM);
    releaseSoundscape(first);
    setSoundscape(REALM);
    vi.runAllTimers();
    expect(live(BED)).toHaveLength(1);
    expect(live("/audio/music/x.wav")).toHaveLength(1);
  });

  it("the same layer at a new level is replaced once, never doubled", async () => {
    const { setSoundscape } = await fresh();
    setSoundscape({ ...REALM, id: "full", ambienceGain: 1 });
    setSoundscape(REALM);
    vi.runAllTimers();
    const bed = live(BED);
    expect(bed).toHaveLength(1);
    expect(bed[0].vol).toBeCloseTo(0.5 * 0.45);
  });

  it("fading to silence on release stops every layer", async () => {
    const { setSoundscape, releaseSoundscape } = await fresh();
    releaseSoundscape(setSoundscape(REALM));
    vi.runAllTimers();
    expect(live(BED)).toHaveLength(0);
  });
});
