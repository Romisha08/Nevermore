import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { scanHex } from "@core/realm/contrast";
import {
  MAX_LINE_WORDS,
  findForbidden,
  findThresholdPhrases,
  wordCount,
} from "@core/realm/feedbackCopy";
import { hotspotLayoutProblems } from "@core/realm/hotspotLayout";

import {
  CHARACTER_BUTTON_OFFSET,
  CURIOSITIES,
  FOREGROUND_RECTS,
  HOTSPOTS,
  SALEM_AT,
} from "./content/layout";
import { ACTIVITY_TEXT, ALL_WILDS_LINES } from "./content/lines";
import { WILDS_COLOURS } from "./content/palette";
import { whisperingWildsConfig } from "./realm.config";
import { WILDS_ACTIVITIES, whisperingWildsSpec } from "./whisperingWildsSpec";

const ROOT = resolve(import.meta.dirname, "../../..");
const REALM_DIR = resolve(import.meta.dirname);
const ART_DIR = join(ROOT, "src/assets/scenes/realms/whispering-wilds");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe("Whispering Wilds language (REQ-R04-06, R02-11)", () => {
  it.each(ALL_WILDS_LINES.map((l) => [l]))(
    '"%s" is kind, short and never mentions a threshold',
    (line) => {
      expect(findForbidden(line)).toEqual([]);
      expect(findThresholdPhrases(line)).toEqual([]);
      expect(wordCount(line)).toBeLessThanOrEqual(MAX_LINE_WORDS);
    },
  );

  it("activity titles have 4 words or fewer", () => {
    for (const a of Object.values(ACTIVITY_TEXT))
      expect(wordCount(a.title)).toBeLessThanOrEqual(4);
  });
});

describe("Whispering Wilds layout (REQ-R02-03, design §4.2)", () => {
  it("the three hotspots and Salem’s button sit in the central column, apart, clear of the foreground", () => {
    const circles = [
      ...Object.entries(HOTSPOTS).map(([id, p]) => ({ id, ...p })),
      { id: "salem", x: SALEM_AT.x, y: SALEM_AT.y - CHARACTER_BUTTON_OFFSET },
    ];
    expect(hotspotLayoutProblems(circles, FOREGROUND_RECTS)).toEqual([]);
  });

  it("has at least four optional curiosities inside x 300–1300, y 150–780", () => {
    expect(CURIOSITIES.length).toBeGreaterThanOrEqual(4);
    for (const c of CURIOSITIES) {
      expect(c.x).toBeGreaterThanOrEqual(300);
      expect(c.x).toBeLessThanOrEqual(1300);
      expect(c.y).toBeGreaterThanOrEqual(150);
      expect(c.y).toBeLessThanOrEqual(780);
    }
  });

  it("defines the three activities in design order, with 4 rounds and a camera zoom of 1.35 or less", () => {
    expect(WILDS_ACTIVITIES.map((a) => a.id)).toEqual([
      "lost-forest-paths",
      "firefly-sequence",
      "ancient-tree-riddles",
    ]);
    for (const a of WILDS_ACTIVITIES) {
      expect(a.requiredRounds).toBe(4);
      expect(a.focus.zoom).toBeLessThanOrEqual(1.35);
      expect(Object.keys(whisperingWildsSpec.views)).toContain(a.id);
    }
  });
});

describe("Whispering Wilds colours and art (REQ-R06-11, design §2.5)", () => {
  it("code uses only token and realm palette colours", () => {
    const tokens = new Set(
      [
        ...readFileSync(
          join(ROOT, "src/core/tokens/tokens.ts"),
          "utf8",
        ).matchAll(/#[0-9A-Fa-f]{6}\b/g),
      ].map((m) => m[0].toUpperCase()),
    );
    const allowed = new Set([...WILDS_COLOURS, ...tokens]);
    const code = files(REALM_DIR)
      .filter(
        (f) =>
          /\.(ts|tsx|css)$/.test(f) &&
          !f.endsWith(".test.ts") &&
          !f.endsWith(".test.tsx"),
      )
      .map((path) => ({ path, text: readFileSync(path, "utf8") }));
    expect(scanHex(code, allowed).strict).toEqual([]);
  });

  it.each(readdirSync(ART_DIR).map((f) => [f]))(
    "%s is a small, self-contained SVG with no filters",
    (file) => {
      const text = readFileSync(join(ART_DIR, file), "utf8");
      expect(text.trimStart().startsWith("<svg")).toBe(true);
      for (const tag of [
        "<filter",
        "<foreignObject",
        "<image",
        "<script",
        "<text",
      ])
        expect(text).not.toContain(tag);
      expect(text).not.toMatch(/href="(?!#)/);
      expect(text.length).toBeLessThanOrEqual(80 * 1024);
      if (file.startsWith("l"))
        expect(text).toContain('viewBox="0 0 1600 900"');
    },
  );
});

describe("Whispering Wilds audio (REQ-R07, design §9.1)", () => {
  const pathOf = (p: string) => join(ROOT, "public", p);
  const wav = (p: string) => {
    const buf = readFileSync(pathOf(p));
    expect(buf.toString("ascii", 0, 4)).toBe("RIFF");
    expect(buf.toString("ascii", 8, 12)).toBe("WAVE");
    const n = (buf.length - 44) / 2;
    const s = (i: number) => buf.readInt16LE(44 + i * 2) / 32767;
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(s(i)));
    return { peak, first: s(0), last: s(n - 1) };
  };
  const { audio } = whisperingWildsConfig;

  it("every configured path is a WAV that exists", () => {
    for (const p of [
      audio.musicTrack,
      ...audio.ambienceLayers,
      audio.realmSelectSfx,
      audio.realmEnterSfx,
    ]) {
      expect(p.endsWith(".wav"), p).toBe(true);
      expect(() => readFileSync(pathOf(p)), p).not.toThrow();
    }
    expect(audio.ambienceLayers).toHaveLength(1);
    expect(whisperingWildsSpec.restoredAmbience).toBeUndefined();
  });

  it("loops join smoothly, nothing clips, and the music sits above every effect", () => {
    const music = wav(audio.musicTrack);
    for (const p of [audio.musicTrack, ...audio.ambienceLayers]) {
      const w = wav(p);
      expect(w.peak, p).toBeLessThan(1);
      expect(Math.abs(w.first - w.last), p).toBeLessThan(0.02);
      expect(w.peak, p).toBeLessThanOrEqual(music.peak);
    }
    expect(wav("/audio/sfx/realm/wilds-grow.wav").peak).toBeLessThanOrEqual(
      music.peak * 0.875,
    );
  });
});
