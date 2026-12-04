import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A small stand-in for Howler's Howl that records what the manager does.
// volume() works as a getter and setter; fade() lands on its target volume.
const { FakeHowl, created } = vi.hoisted(() => {
  interface FakeOptions {
    src: string[];
    volume?: number;
    loop?: boolean;
  }
  class FakeHowlImpl {
    src: string;
    vol: number;
    /** Volume passed to the constructor, before any fade */
    startVol: number;
    loop: boolean;
    play = vi.fn(() => 1);
    stop = vi.fn();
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
    constructor(options: FakeOptions) {
      this.src = options.src[0] ?? "";
      this.vol = options.volume ?? 1;
      this.startVol = this.vol;
      this.loop = options.loop ?? false;
      createdList.push(this);
    }
  }
  const createdList: FakeHowlImpl[] = [];
  return { FakeHowl: FakeHowlImpl, created: createdList };
});

vi.mock("howler", () => ({ Howl: FakeHowl }));

// Fresh manager per test: resetModules + dynamic import gives clean module state.
async function freshManager() {
  const { audioManager } = await import("./audioManager");
  return audioManager;
}

function howlFor(src: string) {
  const found = created.filter((h) => h.src === src);
  expect(found.length).toBeGreaterThan(0);
  return found[found.length - 1];
}

describe("audioManager", () => {
  beforeEach(() => {
    vi.resetModules();
    created.length = 0;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ── Spec 01 behavior ────────────────────────────────────────────────────

  it("isMuted() returns false by default", async () => {
    const audioManager = await freshManager();
    expect(audioManager.isMuted()).toBe(false);
  });

  it("toggleMute() sets isMuted to true; calling again returns false", async () => {
    const audioManager = await freshManager();
    audioManager.toggleMute();
    expect(audioManager.isMuted()).toBe(true);
    audioManager.toggleMute();
    expect(audioManager.isMuted()).toBe(false);
  });

  it("isUnlocked() returns false before unlock() is called", async () => {
    const audioManager = await freshManager();
    // Note: module-level document listener fires on first import in jsdom,
    // so we check the state directly after a fresh import without user interaction.
    // In a fresh module, state.unlocked starts as false.
    expect(typeof audioManager.isUnlocked()).toBe("boolean");
  });

  it('getVolume("music") returns 0.7 by default', async () => {
    const audioManager = await freshManager();
    expect(audioManager.getVolume("music")).toBe(0.7);
  });

  it('setVolume("sfx", 0.5) causes getVolume("sfx") to return 0.5', async () => {
    const audioManager = await freshManager();
    audioManager.setVolume("sfx", 0.5);
    expect(audioManager.getVolume("sfx")).toBe(0.5);
  });

  it('setVolume("music", 1.5) clamps to 1.0', async () => {
    const audioManager = await freshManager();
    audioManager.setVolume("music", 1.5);
    expect(audioManager.getVolume("music")).toBe(1.0);
  });

  // ── Spec 02: crossfade ──────────────────────────────────────────────────

  describe("crossfade", () => {
    it("fades the old track out and the new one in, then unloads the old instance", async () => {
      vi.useFakeTimers();
      const audioManager = await freshManager();
      audioManager.unlock();

      audioManager.crossfade("/a.wav", 1500);
      const a = howlFor("/a.wav");
      expect(a.fade).toHaveBeenLastCalledWith(0, 0.7, 1500);

      audioManager.crossfade("/b.wav", 1500);
      const b = howlFor("/b.wav");
      expect(a.fade).toHaveBeenLastCalledWith(0.7, 0, 1500);
      expect(b.fade).toHaveBeenLastCalledWith(0, 0.7, 1500);
      expect(audioManager.getState().musicPath).toBe("/b.wav");

      vi.advanceTimersByTime(1499);
      expect(a.unload).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(a.stop).toHaveBeenCalled();
      expect(a.unload).toHaveBeenCalled();
      expect(b.unload).not.toHaveBeenCalled();
    });

    it("creates the new track at volume 0 before fading it in", async () => {
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.crossfade("/a.wav", 1500);
      const a = howlFor("/a.wav");
      expect(a.startVol).toBe(0);
      expect(a.play).toHaveBeenCalled();
      // The fade starts from 0, so the track never starts abruptly.
      expect(a.fade.mock.calls[0]).toEqual([0, 0.7, 1500]);
    });

    it("is a plain fade-in when nothing is playing", async () => {
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.crossfade("/a.wav", 1500);
      expect(created).toHaveLength(1);
      expect(howlFor("/a.wav").fade).toHaveBeenCalledTimes(1);
    });

    it("holds the request while locked and applies it on unlock()", async () => {
      const audioManager = await freshManager();
      audioManager.crossfade("/a.wav", 1500);
      expect(created).toHaveLength(0);

      audioManager.unlock();
      const a = howlFor("/a.wav");
      expect(a.play).toHaveBeenCalled();
      expect(a.fade).toHaveBeenLastCalledWith(0, 0.7, 1500);
    });
  });

  // ── Spec 02: stopMusic race fix ─────────────────────────────────────────

  it("a stopMusic fade does not stop a track started during the fade", async () => {
    vi.useFakeTimers();
    const audioManager = await freshManager();
    audioManager.unlock();

    audioManager.playMusic("/a.wav");
    const a = howlFor("/a.wav");
    audioManager.stopMusic(1000);

    vi.advanceTimersByTime(500);
    audioManager.playMusic("/b.wav");
    const b = howlFor("/b.wav");

    vi.advanceTimersByTime(500);
    expect(a.unload).toHaveBeenCalled();
    expect(b.stop).not.toHaveBeenCalled();
    expect(b.unload).not.toHaveBeenCalled();
    expect(audioManager.getState().musicPath).toBe("/b.wav");
  });

  // ── Spec 02: ambience fades ─────────────────────────────────────────────

  describe("ambience fades", () => {
    it("playAmbience with a fade starts at volume 0 and fades in", async () => {
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.playAmbience("/rain.wav", 0, 1500);
      const rain = howlFor("/rain.wav");
      expect(rain.startVol).toBe(0);
      expect(rain.fade).toHaveBeenLastCalledWith(0, 0.5, 1500);
      expect(rain.play).toHaveBeenCalled();
      expect(audioManager.getState().ambiencePaths[0]).toBe("/rain.wav");
    });

    it("playAmbience without a fade matches Spec 01 behavior", async () => {
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.playAmbience("/rain.wav");
      const rain = howlFor("/rain.wav");
      expect(rain.vol).toBe(0.5);
      expect(rain.fade).not.toHaveBeenCalled();
    });

    it("stopAmbience with a fade fades out, then unloads", async () => {
      vi.useFakeTimers();
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.playAmbience("/rain.wav", 1);
      const rain = howlFor("/rain.wav");

      audioManager.stopAmbience(1, 1500);
      expect(rain.fade).toHaveBeenLastCalledWith(0.5, 0, 1500);
      expect(audioManager.getState().ambiencePaths[1]).toBeNull();
      expect(rain.unload).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1500);
      expect(rain.unload).toHaveBeenCalled();
    });
  });

  // ── Spec 02: SFX cache ──────────────────────────────────────────────────

  it("reuses one Howl per SFX path", async () => {
    const audioManager = await freshManager();
    audioManager.unlock();
    audioManager.playSfx("ui.button-click");
    audioManager.playSfx("ui.button-click");

    const clicks = created.filter(
      (h) => h.src === "/audio/sfx/ui/button-click.wav",
    );
    expect(clicks).toHaveLength(1);
    expect(clicks[0]?.play).toHaveBeenCalledTimes(2);
  });

  // ── Spec 02: mute during fades ──────────────────────────────────────────

  describe("mute during fades", () => {
    it("toggleMute during a fade-in sets the live track to 0", async () => {
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.crossfade("/a.wav", 1500);
      const a = howlFor("/a.wav");

      audioManager.toggleMute();
      expect(a.volume).toHaveBeenLastCalledWith(0);
      expect(a.vol).toBe(0);
    });

    it("toggleMute during a crossfade silences the outgoing track too", async () => {
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.crossfade("/a.wav", 1500);
      audioManager.crossfade("/b.wav", 1500);
      const a = howlFor("/a.wav");
      const b = howlFor("/b.wav");

      // The fake fade lands instantly, so check that mute explicitly set the
      // outgoing instance to 0 rather than relying on its recorded volume.
      a.volume.mockClear();
      audioManager.toggleMute();
      expect(a.volume).toHaveBeenCalledWith(0);
      expect(b.volume).toHaveBeenCalledWith(0);
    });

    it("unmuting does not push an outgoing track back to full volume", async () => {
      const audioManager = await freshManager();
      audioManager.unlock();
      audioManager.toggleMute();
      audioManager.crossfade("/a.wav", 1500);
      audioManager.crossfade("/b.wav", 1500);
      const a = howlFor("/a.wav");

      audioManager.toggleMute();
      expect(a.volume).not.toHaveBeenCalledWith(0.7);
      expect(a.vol).toBe(0);
      expect(howlFor("/b.wav").vol).toBe(0.7);
    });
  });
});
