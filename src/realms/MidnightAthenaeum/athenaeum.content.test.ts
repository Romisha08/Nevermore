import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { assertPool } from "@core/realm/contentPicker";
import { scanHex } from "@core/realm/contrast";
import {
  MAX_LINE_WORDS,
  findForbidden,
  findThresholdPhrases,
  wordCount,
} from "@core/realm/feedbackCopy";
import {
  MIN_HIT_DIAMETER,
  hotspotLayoutProblems,
} from "@core/realm/hotspotLayout";

import {
  BOOK_HIT_DIAMETER,
  CHARACTER_BUTTON_OFFSET,
  CURIOSITIES,
  FOREGROUND_RECTS,
  HOTSPOTS,
  PLAQUES,
  QUILL_AT,
} from "./content/layout";
import { ACTIVITY_TEXT, ALL_ATH_LINES } from "./content/lines";
import { ATH_COLOURS } from "./content/palette";
import { ATH_ACTIVITIES, midnightAthenaeumSpec } from "./midnightAthenaeumSpec";
import { midnightAthenaeumConfig } from "./realm.config";

const ROOT = resolve(import.meta.dirname, "../../..");
const REALM_DIR = resolve(import.meta.dirname);
const ART_DIR = join(ROOT, "src/assets/scenes/realms/midnight-athenaeum");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

const kind = (line: string) => {
  expect(findForbidden(line), line).toEqual([]);
  expect(findThresholdPhrases(line), line).toEqual([]);
  expect(wordCount(line), line).toBeLessThanOrEqual(MAX_LINE_WORDS);
};

describe("Midnight Athenaeum language (REQ-R04-06, R02-11)", () => {
  it.each(ALL_ATH_LINES.map((l) => [l]))(
    '"%s" is kind, short and never mentions a threshold',
    (line) => {
      kind(line);
    },
  );

  it("activity titles have 4 words or fewer", () => {
    for (const a of Object.values(ACTIVITY_TEXT))
      expect(wordCount(a.title)).toBeLessThanOrEqual(4);
  });
});

describe("Midnight Athenaeum layout (REQ-R02-03, design §5.2)", () => {
  it("the three books have enlarged hit areas; they and Quill’s button sit in the central column, apart, clear of the foreground", () => {
    expect(BOOK_HIT_DIAMETER).toBeGreaterThan(MIN_HIT_DIAMETER);
    for (const a of ATH_ACTIVITIES)
      expect(a.hotspot.diameter).toBe(BOOK_HIT_DIAMETER);
    const circles = [
      ...Object.entries(HOTSPOTS).map(([id, p]) => ({
        id,
        ...p,
        diameter: BOOK_HIT_DIAMETER,
      })),
      { id: "quill", x: QUILL_AT.x, y: QUILL_AT.y - CHARACTER_BUTTON_OFFSET },
    ];
    expect(hotspotLayoutProblems(circles, FOREGROUND_RECTS)).toEqual([]);
  });

  it("every book has a name plaque below it, and the plaques never overlap one another", () => {
    for (const [id, at] of Object.entries(HOTSPOTS)) {
      const plaque = PLAQUES[id as keyof typeof PLAQUES];
      expect(plaque.x).toBe(at.x);
      expect(plaque.y).toBeGreaterThan(at.y + BOOK_HIT_DIAMETER / 2);
    }
    expect(
      Math.abs(PLAQUES["letter-hunt"].x - PLAQUES["broken-storybook"].x),
    ).toBeGreaterThanOrEqual(260);
    expect(
      PLAQUES["letter-hunt"].y - PLAQUES["words-come-alive"].y,
    ).toBeGreaterThanOrEqual(110);
  });

  it("has five optional curiosities that never overlap a book or Quill", () => {
    expect(CURIOSITIES).toHaveLength(5);
    const quill = { x: QUILL_AT.x, y: QUILL_AT.y - CHARACTER_BUTTON_OFFSET };
    for (const c of CURIOSITIES) {
      kind(c.reaction);
      for (const h of Object.values(HOTSPOTS))
        expect(Math.hypot(c.x - h.x, c.y - h.y), c.id).toBeGreaterThanOrEqual(
          (MIN_HIT_DIAMETER + BOOK_HIT_DIAMETER) / 2,
        );
      expect(
        Math.hypot(c.x - quill.x, c.y - quill.y),
        c.id,
      ).toBeGreaterThanOrEqual(MIN_HIT_DIAMETER);
    }
  });

  it("defines the three activities in design order, with 4 rounds and a gentle camera", () => {
    expect(ATH_ACTIVITIES.map((a) => a.id)).toEqual([
      "letter-hunt",
      "words-come-alive",
      "broken-storybook",
    ]);
    for (const a of ATH_ACTIVITIES) {
      expect(a.requiredRounds).toBe(4);
      expect(a.focus.zoom).toBeLessThanOrEqual(1.35);
      expect(Object.keys(midnightAthenaeumSpec.views)).toContain(a.id);
    }
  });
});

describe("Midnight Athenaeum colours, art and sound", () => {
  it("code uses only token and realm palette colours", () => {
    const tokens = new Set(
      [
        ...readFileSync(
          join(ROOT, "src/core/tokens/tokens.ts"),
          "utf8",
        ).matchAll(/#[0-9A-Fa-f]{6}\b/g),
      ].map((m) => m[0].toUpperCase()),
    );
    const allowed = new Set([...ATH_COLOURS, ...tokens]);
    const code = files(REALM_DIR)
      .filter((f) => /\.(ts|tsx|css)$/.test(f) && !/\.test\.tsx?$/.test(f))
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
      expect(text).toContain('viewBox="0 0 1600 900"');
    },
  );

  it("plays one quiet bed under its own music, with no ticking, all WAV files that exist", () => {
    const { audio } = midnightAthenaeumConfig;
    expect(audio.ambienceLayers).toEqual([
      "/audio/ambience/midnight-athenaeum/room-tone.wav",
    ]);
    expect(JSON.stringify(audio)).not.toMatch(/tick/i);
    expect(midnightAthenaeumSpec.restoredAmbience).toBeUndefined();
    const wav = (p: string) => readFileSync(join(ROOT, "public", p));
    const peak = (buf: Buffer) => {
      let m = 0;
      for (let i = 44; i + 1 < buf.length; i += 2)
        m = Math.max(m, Math.abs(buf.readInt16LE(i) / 32767));
      return m;
    };
    for (const p of [
      audio.musicTrack,
      ...audio.ambienceLayers,
      audio.realmSelectSfx,
      audio.realmEnterSfx,
    ]) {
      expect(p.endsWith(".wav"), p).toBe(true);
      expect(wav(p).toString("ascii", 8, 12), p).toBe("WAVE");
    }
    const music = peak(wav(audio.musicTrack));
    expect(peak(wav(audio.ambienceLayers[0]))).toBeLessThan(music);
    expect(
      peak(wav("/audio/sfx/realm/athenaeum-page.wav")),
    ).toBeLessThanOrEqual(music * 0.875);
    for (const p of [audio.musicTrack, audio.ambienceLayers[0]]) {
      const b = wav(p);
      expect(
        Math.abs(b.readInt16LE(44) - b.readInt16LE(b.length - 2)) / 32767,
        p,
      ).toBeLessThan(0.02);
    }
  });
});

describe("content pools hold at least six items per tier", () => {
  it("every pool passes the shared check", async () => {
    const { LETTER_WORDS } = await import("./challenges/LetterHunt/content");
    const { WORD_ROUNDS } = await import("./challenges/WordsComeAlive/content");
    const { STORIES } = await import("./challenges/BrokenStorybook/content");
    expect(() => {
      assertPool(LETTER_WORDS, "letter-hunt");
      assertPool(WORD_ROUNDS, "words-come-alive");
      assertPool(STORIES, "broken-storybook");
    }).not.toThrow();
  });
});
