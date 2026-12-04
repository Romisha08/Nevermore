import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { soundCatalog } from "@core/audio/soundCatalog";
import type { SfxEvent } from "@core/types/audio";

import { REALM_AMBIENCE_GAIN, soundscapeFor } from "./soundscape";

// Spec 04 task 1.7 (design §9.1, REQ-R07). The generator runs into a temporary
// folder for the format checks; the files in public/audio are checked as they are.

const PUBLIC = resolve(process.cwd(), "public");
/** The music bed the effects are measured against until each realm has its own (Atlas theme). */
const MUSIC_PEAK = 0.28;
const MAX_SFX_PEAK = 0.875 * MUSIC_PEAK;

const NEW_FILES = [
  ...[
    "pick",
    "place",
    "hint",
    "reveal",
    "finale",
    "note-1",
    "note-2",
    "note-3",
    "note-4",
    "note-5",
  ].map((n) => `sfx/realm/${n}.wav`),
  ...[
    "wilds-grow",
    "athenaeum-page",
    "crypt-gear-lock",
    "conservatory-water",
    "atelier-snap",
    "hearth-glow",
  ].map((n) => `sfx/realm/${n}.wav`),
  // Spec 04 PA1: the Atelier entrance cues (design §5.5.1)
  ...[
    "atelier-chuckle",
    "atelier-bristle",
    "atelier-splash",
    "atelier-drip",
  ].map((n) => `sfx/realm/${n}.wav`),
  ...[
    "correct-answer",
    "incorrect-answer",
    "encouragement",
    "challenge-complete",
  ].map((n) => `sfx/feedback/${n}.wav`),
];

/** Audio that existed before Spec 04, with its SHA-256. It must never change. */
const EXISTING_AUDIO: Record<string, string> = {
  "atlas/atlas-theme.wav":
    "2bbc5a3347e8f6932a3ce2270daf043d0cde13a6e2501d0d0e344d5177b2ded1",
  "atlas/sea-night.wav":
    "beae95702a1ce62898c4cb7b5c3d22def712962116dfb7d5c33a1d0281b3c673",
  "atlas/wind-chimes.wav":
    "b436e351983a13a01f54dab5150da5108247b127be18ab88f552e6d9bdd49bcf",
  "intro/hearth-crackle.wav":
    "3eb0db5b0078432cdf05875b4b7aaae9a611d2805dbeada86bc4bebe307e189f",
  "intro/society-hall.wav":
    "9e7a646402133cf835c694580e289d5de1116c165a67e219e3a469901585d0fc",
  "opening/door-open.wav":
    "e8791b4091014589bc5473fddeb674b3423c5bea18ff5241309d19bdb1eb06b3",
  "opening/gothic-ambience.wav":
    "512b744001c12fcd00aebd657395de76db602d67a9d98d14a540b52822844d65",
  "opening/storm-rain.wav":
    "223f3b8c3d7666ef3454b080e52f6e140306de471d0789d0d5f0e00c98a01865",
  "opening/thunder-distant.wav":
    "c7c3671f58a54c3116d3fe5e29ac88d4de1a16485eca82726814160af35e3536",
  "opening/title-reveal.wav":
    "ef8329c69095ac78baec3cf5370ab54da78f0dca46dc0a5804cea790da4228e4",
  "opening/wind-soft.wav":
    "6566339a272984c64f605259d5c1e7aa997fcc240f08c2351e66e7aa2c9e0c06",
  "sfx/characters/morrow-chime.wav":
    "41352c8dfea328b23379f803e91992ba7007c7ad17339fad07af03472152072f",
  "sfx/ui/begin-adventure.wav":
    "d9d9c6cb0e7ea0981bfc7c7ea080beb33046a4528518ee9f413c5d5efd98ee8d",
  "sfx/ui/button-click.wav":
    "ed603317987a2ce6d7568abdde6a897f8724e69febd39c49077ae7ec6e50aaed",
  "sfx/ui/realm-enter.wav":
    "8052e0ab633ef2d64330f7082bed32f277dcc013e3c1bd68a1b209b6c0aaba82",
  "sfx/ui/realm-select.wav":
    "7796729329f538c53f71a2bb071bdfce0da867c883f521aac7b719575d335dd1",
};

/** Catalog entries whose files do not exist yet. Known and owned elsewhere; the list must not grow. */
const KNOWN_MISSING: SfxEvent[] = [
  "ui.button-hover",
  "ui.modal-open",
  "ui.modal-close",
  "opening.wind-soft",
  "opening.page-turn",
];

function readWav(path: string) {
  const buf = readFileSync(path);
  const count = buf.readUInt32LE(40) / 2;
  const samples = new Float64Array(count);
  for (let i = 0; i < count; i++)
    samples[i] = buf.readInt16LE(44 + i * 2) / 32767;
  return {
    riff: buf.toString("ascii", 0, 4),
    channels: buf.readUInt16LE(22),
    rate: buf.readUInt32LE(24),
    bits: buf.readUInt16LE(34),
    samples,
    bytes: buf,
  };
}

const peakOf = (s: Float64Array) =>
  s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

let runA = "";
let runB = "";
const script = resolve(process.cwd(), "scripts/generate-placeholder-audio.mjs");

beforeAll(() => {
  runA = mkdtempSync(join(tmpdir(), "realm-audio-a-"));
  runB = mkdtempSync(join(tmpdir(), "realm-audio-b-"));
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

describe("Spec 04 placeholder sounds", () => {
  it.each(NEW_FILES)(
    "%s is a mono 16-bit WAV, soft at both ends, never clipping",
    (file) => {
      const wav = readWav(join(PUBLIC, "audio", file));
      expect(wav.riff).toBe("RIFF");
      expect(wav.channels).toBe(1);
      expect(wav.bits).toBe(16);
      expect(wav.rate).toBe(22050);
      const peak = peakOf(wav.samples);
      expect(peak).toBeGreaterThan(0.05);
      expect(peak).toBeLessThan(0.99);
      // A 20 ms attack: the first 5 ms stay near silence, and the file ends at rest.
      const first5ms = wav.samples.subarray(0, Math.round(0.005 * 22050));
      expect(peakOf(first5ms)).toBeLessThan(0.02);
      expect(Math.abs(wav.samples[wav.samples.length - 1])).toBeLessThan(0.005);
    },
  );

  it.each(NEW_FILES)("%s peaks at or below 0.875 × the music peak", (file) => {
    expect(
      peakOf(readWav(join(PUBLIC, "audio", file)).samples),
    ).toBeLessThanOrEqual(MAX_SFX_PEAK + 0.001);
  });

  it.each(NEW_FILES)(
    "%s is byte-identical across two generator runs and matches the committed file",
    (file) => {
      const a = readWav(join(runA, file)).bytes;
      expect(a.equals(readWav(join(runB, file)).bytes)).toBe(true);
      expect(a.equals(readFileSync(join(PUBLIC, "audio", file)))).toBe(true);
    },
  );

  it('keeps the "not yet" tone low and soft, with no sharp high content', () => {
    const { samples } = readWav(
      join(PUBLIC, "audio", "sfx/feedback/incorrect-answer.wav"),
    );
    // Sample-to-sample steps stay tiny when nothing above a few kHz is present.
    let biggestStep = 0;
    for (let i = 1; i < samples.length; i++)
      biggestStep = Math.max(
        biggestStep,
        Math.abs(samples[i] - samples[i - 1]),
      );
    expect(biggestStep).toBeLessThan(0.01);
  });
});

describe("the catalog and the files on disk (REQ-R07-09)", () => {
  const spec04: SfxEvent[] = [
    ...(Object.keys(soundCatalog) as SfxEvent[]).filter((e) =>
      e.startsWith("realm."),
    ),
    "feedback.challenge-complete",
    "feedback.correct-answer",
    "feedback.incorrect-answer",
    "feedback.encouragement",
    "ui.button-click",
  ];

  // 16 from design §9.1, plus the four PA1 entrance cues (design §5.5.1).
  it("has the 20 realm events", () => {
    expect(spec04.filter((e) => e.startsWith("realm."))).toHaveLength(20);
  });

  it.each(spec04)("%s points at a WAV that exists", (event) => {
    const path = soundCatalog[event];
    expect(path).toMatch(/\.wav$/);
    expect(existsSync(join(PUBLIC, path))).toBe(true);
  });

  it("lists exactly the known missing files, so the list cannot grow unnoticed", () => {
    const missing = (Object.keys(soundCatalog) as SfxEvent[]).filter(
      (e) => !existsSync(join(PUBLIC, soundCatalog[e])),
    );
    expect(missing.sort()).toEqual([...KNOWN_MISSING].sort());
  });

  it.each(Object.entries(EXISTING_AUDIO))(
    "pre-existing %s is unchanged",
    (file, hash) => {
      expect(
        createHash("sha256")
          .update(readFileSync(join(PUBLIC, "audio", file)))
          .digest("hex"),
      ).toBe(hash);
    },
  );
});

describe("soundscapeFor (design §9.1)", () => {
  const config = {
    id: "whispering-wilds" as const,
    audio: {
      musicTrack: "/audio/music/x.wav",
      ambienceLayers: ["/audio/ambience/x/a.wav", "/audio/ambience/x/b.wav"],
      realmSelectSfx: "",
      realmEnterSfx: "",
    },
  };

  it("keeps one quiet bed under the music, even if a config lists more", () => {
    for (const level of [0, 1, 2, 3] as const) {
      const scape = soundscapeFor(config, level);
      expect(scape.music).toBe(config.audio.musicTrack);
      expect(scape.ambience).toEqual([config.audio.ambienceLayers[0]]);
      expect(scape.ambienceGain).toBe(REALM_AMBIENCE_GAIN);
      expect(REALM_AMBIENCE_GAIN).toBeLessThan(0.6);
    }
  });

  it("adds a restored layer only from level 2 and only when one is given", () => {
    expect(soundscapeFor(config, 1, "/r.wav").ambience).toHaveLength(1);
    expect(soundscapeFor(config, 2, "/r.wav").ambience).toEqual([
      config.audio.ambienceLayers[0],
      "/r.wav",
    ]);
    expect(soundscapeFor(config, 3).ambience).toHaveLength(1);
  });

  it("returns the same object within a level band, so the claim is not renewed", () => {
    expect(soundscapeFor(config, 0, "/r.wav")).toBe(
      soundscapeFor(config, 1, "/r.wav"),
    );
    expect(soundscapeFor(config, 2, "/r.wav")).toBe(
      soundscapeFor(config, 3, "/r.wav"),
    );
    expect(soundscapeFor(config, 2, "/r.wav").music).toBe(
      soundscapeFor(config, 0, "/r.wav").music,
    );
  });
});

describe("volume is the child\u2019s choice (REQ-R07-10)", () => {
  it("no realm code calls setVolume", () => {
    const roots = ["src/core/realm", "src/realms", "src/ui"].map((d) =>
      resolve(process.cwd(), d),
    );
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (
          /\.tsx?$/.test(name) &&
          !/\.test\.tsx?$/.test(name) &&
          readFileSync(p, "utf8").includes("setVolume(")
        )
          offenders.push(p);
      }
    };
    for (const r of roots) walk(r);
    expect(offenders).toEqual([]);
  });
});
