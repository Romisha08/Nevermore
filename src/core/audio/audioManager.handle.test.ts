import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

// Spec 04 PA1 (design §5.5.1): `playSfxHandle` plays like `playSfx` and returns a handle that
// stops only its own sound id. The fake Howl tracks which ids are playing.
const { FakeHowl, created } = vi.hoisted(() => {
  interface FakeOptions {
    src: string[];
    volume?: number;
  }
  let nextId = 1;
  class FakeHowlImpl {
    src: string;
    vol: number;
    readonly playing = new Set<number>();
    play = vi.fn(() => {
      const id = nextId++;
      this.playing.add(id);
      return id;
    });
    stop = vi.fn((id?: number) => {
      if (id === undefined) this.playing.clear();
      else this.playing.delete(id);
      return this;
    });
    unload = vi.fn();
    fade = vi.fn(() => this);
    volume = vi.fn((v?: number) => {
      if (v === undefined) return this.vol;
      this.vol = v;
      return this;
    });
    constructor(options: FakeOptions) {
      this.src = options.src[0] ?? "";
      this.vol = options.volume ?? 1;
      createdList.push(this);
    }
  }
  const createdList: FakeHowlImpl[] = [];
  return { FakeHowl: FakeHowlImpl, created: createdList };
});

vi.mock("howler", () => ({ Howl: FakeHowl }));

async function freshManager() {
  const { audioManager } = await import("./audioManager");
  const { soundCatalog } = await import("./soundCatalog");
  return { audioManager, soundCatalog };
}

const howlsFor = (src: string) => created.filter((h) => h.src === src);
const playingCount = () => created.reduce((n, h) => n + h.playing.size, 0);

describe("audioManager.playSfxHandle (PA1)", () => {
  beforeEach(() => {
    vi.resetModules();
    created.length = 0;
  });

  it("plays the same file at the same volume as playSfx, from the same cached Howl", async () => {
    const { audioManager, soundCatalog } = await freshManager();
    audioManager.playSfx("realm.atelier.splash");
    audioManager.playSfxHandle("realm.atelier.splash");
    const howls = howlsFor(soundCatalog["realm.atelier.splash"]);
    expect(howls).toHaveLength(1);
    expect(howls[0].play).toHaveBeenCalledTimes(2);
    expect(howls[0].vol).toBeCloseTo(0.8);
  });

  it("stop() ends only its own instance; other plays of the same and other events keep playing", async () => {
    const { audioManager, soundCatalog } = await freshManager();
    const first = audioManager.playSfxHandle("realm.atelier.bristle");
    audioManager.playSfxHandle("realm.atelier.bristle");
    audioManager.playSfx("realm.atelier.bristle");
    audioManager.playSfxHandle("realm.atelier.drip");
    const bristle = howlsFor(soundCatalog["realm.atelier.bristle"])[0];
    const firstId = bristle.play.mock.results[0]?.value as number;

    first.stop();

    expect(bristle.stop).toHaveBeenCalledTimes(1);
    expect(bristle.stop).toHaveBeenCalledWith(firstId);
    expect(bristle.playing.has(firstId)).toBe(false);
    expect(bristle.playing.size).toBe(2);
    expect(howlsFor(soundCatalog["realm.atelier.drip"])[0].playing.size).toBe(
      1,
    );
  });

  it("stops at once: no fade, and no unload of the shared Howl", async () => {
    const { audioManager, soundCatalog } = await freshManager();
    const handle = audioManager.playSfxHandle("realm.atelier.chuckle");
    handle.stop();
    const howl = howlsFor(soundCatalog["realm.atelier.chuckle"])[0];
    expect(howl.fade).not.toHaveBeenCalled();
    expect(howl.unload).not.toHaveBeenCalled();
    expect(playingCount()).toBe(0);
  });

  it("returns an inert handle when SFX is muted or everything is muted", async () => {
    const { audioManager } = await freshManager();
    audioManager.setSfxMuted(true);
    const a = audioManager.playSfxHandle("realm.atelier.splash");
    audioManager.setSfxMuted(false);
    audioManager.toggleMute();
    const b = audioManager.playSfxHandle("realm.atelier.splash");
    expect(created).toHaveLength(0);
    expect(() => {
      a.stop();
      b.stop();
    }).not.toThrow();
  });

  it("a repeated or late stop() is harmless", async () => {
    const { audioManager, soundCatalog } = await freshManager();
    const handle = audioManager.playSfxHandle("realm.atelier.drip");
    handle.stop();
    handle.stop();
    const howl = howlsFor(soundCatalog["realm.atelier.drip"])[0];
    expect(howl.stop).toHaveBeenCalledTimes(1);
  });

  it("leaves playSfx unchanged: it returns nothing and never stops anything", async () => {
    const { audioManager, soundCatalog } = await freshManager();
    const returned: unknown = (audioManager.playSfx as (e: string) => unknown)(
      "ui.button-click",
    );
    expect(returned).toBeUndefined();
    const howl = howlsFor(soundCatalog["ui.button-click"])[0];
    expect(howl.play).toHaveBeenCalledTimes(1);
    expect(howl.stop).not.toHaveBeenCalled();
  });
});

describe("playSfxHandle isolation (PA1, Hollow Hearth entrance A3)", () => {
  it("is called only from src/realms/PeculiarAtelier and the Hollow Hearth entrance component (and its own manager and tests)", () => {
    const src = resolve(process.cwd(), "src");
    const callers: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) {
          if (readFileSync(path, "utf8").includes("playSfxHandle"))
            callers.push(relative(src, path).split(sep).join("/"));
        }
      }
    };
    walk(src);
    // The owner approved one narrow addition: the Hollow Hearth entrance ("The Awakening
    // Lanterns"), whose component lives in components/HearthEntrance.tsx.
    const HEARTH_ENTRANCE = "realms/HollowHearth/components/HearthEntrance.tsx";
    const outside = callers.filter(
      (p) =>
        !p.startsWith("realms/PeculiarAtelier/") &&
        p !== HEARTH_ENTRANCE &&
        p !== "core/audio/audioManager.ts",
    );
    expect(outside).toEqual([]);
    expect(callers.some((p) => p.startsWith("realms/PeculiarAtelier/"))).toBe(
      true,
    );
    expect(callers).toContain(HEARTH_ENTRANCE);
  });
});
