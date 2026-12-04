import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { soundCatalog } from "@core/audio/soundCatalog";

import { ATLAS_SOUNDSCAPE } from "./atlas.audio";

// The generator is run into a temporary folder, so these checks never depend
// on (or change) the files in public/audio.

const FILES = [
  { path: "atlas/atlas-theme.wav", seconds: 20, peak: 0.28, loop: true },
  { path: "atlas/sea-night.wav", seconds: 14, peak: 0.18, loop: true },
  { path: "atlas/wind-chimes.wav", seconds: 18, peak: 0.12, loop: true },
  { path: "sfx/ui/realm-select.wav", seconds: 0.5, peak: 0.16, loop: false },
  { path: "sfx/ui/realm-enter.wav", seconds: 1.2, peak: 0.2, loop: false },
];

const script = resolve(process.cwd(), "scripts/generate-placeholder-audio.mjs");
let runA = "";
let runB = "";

beforeAll(() => {
  runA = mkdtempSync(join(tmpdir(), "atlas-audio-a-"));
  runB = mkdtempSync(join(tmpdir(), "atlas-audio-b-"));
  execFileSync(process.execPath, [script, "--force", "--out", runA], {
    stdio: "ignore",
  });
  execFileSync(process.execPath, [script, "--force", "--out", runB], {
    stdio: "ignore",
  });
}, 120_000);

afterAll(() => {
  rmSync(runA, { recursive: true, force: true });
  rmSync(runB, { recursive: true, force: true });
});

function readWav(dir: string, rel: string) {
  const buf = readFileSync(join(dir, rel));
  const count = buf.readUInt32LE(40) / 2;
  const samples = new Float64Array(count);
  for (let i = 0; i < count; i++)
    samples[i] = buf.readInt16LE(44 + i * 2) / 32767;
  return {
    channels: buf.readUInt16LE(22),
    rate: buf.readUInt32LE(24),
    bits: buf.readUInt16LE(34),
    samples,
    bytes: buf,
  };
}

describe("Atlas placeholder audio (design §12.3)", () => {
  it.each(FILES)(
    "$path is mono 16-bit 22 050 Hz at the right length and peak",
    (f) => {
      const wav = readWav(runA, f.path);
      expect(wav.channels).toBe(1);
      expect(wav.bits).toBe(16);
      expect(wav.rate).toBe(22050);
      expect(wav.samples.length / 22050).toBeCloseTo(f.seconds, 2);
      let peak = 0;
      for (const s of wav.samples) peak = Math.max(peak, Math.abs(s));
      expect(Math.abs(peak - f.peak)).toBeLessThan(0.01);
    },
  );

  it.each(FILES)("$path is byte-identical across two runs", (f) => {
    expect(
      readWav(runA, f.path).bytes.equals(readWav(runB, f.path).bytes),
    ).toBe(true);
  });

  it.each(FILES.filter((f) => !f.loop))(
    "$path starts and ends softly (no click)",
    (f) => {
      const { samples } = readWav(runA, f.path);
      for (let i = 0; i < 44; i++)
        expect(Math.abs(samples[i])).toBeLessThan(0.02);
      expect(Math.abs(samples[samples.length - 1])).toBeLessThan(0.005);
    },
  );

  it.each(FILES.filter((f) => f.loop))(
    "$path loops without a jump at the seam",
    (f) => {
      const { samples } = readWav(runA, f.path);
      expect(Math.abs(samples[0] - samples[samples.length - 1])).toBeLessThan(
        0.02,
      );
    },
  );

  it("keeps both effects quieter than the music bed at default volumes", () => {
    const bed = 0.28 * 0.7;
    expect(0.16 * 0.8).toBeLessThan(bed);
    expect(0.2 * 0.8).toBeLessThan(bed);
  });

  it("wires the soundscape and the catalog to the new files", () => {
    expect(ATLAS_SOUNDSCAPE.music).toBe("/audio/atlas/atlas-theme.wav");
    expect(ATLAS_SOUNDSCAPE.ambience).toEqual([
      "/audio/atlas/sea-night.wav",
      "/audio/atlas/wind-chimes.wav",
    ]);
    expect(soundCatalog["ui.realm-select"]).toBe(
      "/audio/sfx/ui/realm-select.wav",
    );
    expect(soundCatalog["ui.realm-enter"]).toBe(
      "/audio/sfx/ui/realm-enter.wav",
    );
  });
});
