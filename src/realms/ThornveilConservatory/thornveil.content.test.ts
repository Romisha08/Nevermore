import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { ACTIVITY_IDS } from "@core/realm/activityIds";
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
import { MAX_ZOOM } from "@ui/ParallaxStage";
import { MAX_ENTRY_MS } from "@ui/RealmTransitionShell";

import {
  CHARACTER_BUTTON_OFFSET,
  CURIOSITIES,
  FOREGROUND_RECTS,
  HOTSPOT_HIT_DIAMETER,
  HOTSPOTS,
  KEEPER_AT,
} from "./content/layout";
import { ACTIVITY_TEXT, ALL_THORNVEIL_LINES, KEEPER } from "./content/lines";
import { THORNVEIL_COLOURS, THORNVEIL_PALETTE } from "./content/palette";
import { THORNVEIL_ENTRY_MAX_MS } from "./entrance";
import {
  THORNVEIL_ACTIVITIES,
  thornveilConservatorySpec,
} from "./thornveilConservatorySpec";

const ROOT = resolve(import.meta.dirname, "../../..");
const REALM_DIR = resolve(import.meta.dirname);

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

describe("Thornveil Conservatory language (REQ-R04-06, R02-11)", () => {
  it.each(ALL_THORNVEIL_LINES.map((l) => [l]))(
    '"%s" is kind, short and never mentions a threshold',
    (line) => {
      kind(line);
    },
  );

  it("activity titles have 4 words or fewer, and the keeper keeps her provisional name (design §7.4)", () => {
    for (const a of Object.values(ACTIVITY_TEXT))
      expect(wordCount(a.title)).toBeLessThanOrEqual(4);
    expect(KEEPER).toBe("Madame Wisteria Thorne");
    expect(thornveilConservatorySpec.characterName).toBe(KEEPER);
  });
});

describe("Thornveil Conservatory layout (REQ-R02-03, design §5.4)", () => {
  it("keeps the approved hotspots, each on its destination", () => {
    expect(HOTSPOTS).toEqual({
      "grow-the-moonflower": { x: 800, y: 650 },
      "perfect-habitat": { x: 680, y: 420 },
      "shadow-experiment": { x: 930, y: 430 },
    });
    expect(
      Object.fromEntries(
        THORNVEIL_ACTIVITIES.map((a) => [
          a.id,
          ACTIVITY_TEXT[a.id as keyof typeof ACTIVITY_TEXT].place,
        ]),
      ),
    ).toEqual({
      "grow-the-moonflower": "The Ancient Seed Vault",
      "perfect-habitat": "The Whispering Pond",
      "shadow-experiment": "The Curious Plant Laboratory",
    });
  });

  it("the three destinations and the keeper’s button sit in the central column, apart, clear of the foreground", () => {
    expect(HOTSPOT_HIT_DIAMETER).toBeGreaterThan(MIN_HIT_DIAMETER);
    const circles = [
      ...THORNVEIL_ACTIVITIES.map((a) => ({
        id: a.id,
        x: a.hotspot.x,
        y: a.hotspot.y,
        diameter: a.hotspot.diameter,
      })),
      {
        id: "keeper",
        x: KEEPER_AT.x,
        y: KEEPER_AT.y - CHARACTER_BUTTON_OFFSET,
      },
    ];
    expect(hotspotLayoutProblems(circles, FOREGROUND_RECTS)).toEqual([]);
  });

  it("has the five design curiosities at their design positions, never overlapping a destination or the keeper", () => {
    expect(CURIOSITIES.map((c) => [c.id, c.x, c.y])).toEqual([
      ["fern", 400, 640],
      ["butterfly", 1000, 300],
      ["fountain", 1180, 560],
      ["statue", 320, 440],
      ["planter", 880, 190],
    ]);
    const keeper = { x: KEEPER_AT.x, y: KEEPER_AT.y - CHARACTER_BUTTON_OFFSET };
    for (const c of CURIOSITIES) {
      kind(c.reaction);
      for (const h of Object.values(HOTSPOTS))
        expect(Math.hypot(c.x - h.x, c.y - h.y), c.id).toBeGreaterThanOrEqual(
          (MIN_HIT_DIAMETER + HOTSPOT_HIT_DIAMETER) / 2,
        );
      expect(
        Math.hypot(c.x - keeper.x, c.y - keeper.y),
        c.id,
      ).toBeGreaterThanOrEqual(MIN_HIT_DIAMETER);
    }
  });
});

describe("Thornveil Conservatory spec and progress wiring", () => {
  it("uses exactly the approved activity ids, in design order, each with a view, 4 rounds and a gentle camera", () => {
    expect(THORNVEIL_ACTIVITIES.map((a) => a.id)).toEqual([
      ...ACTIVITY_IDS["thornveil-conservatory"],
    ]);
    for (const a of THORNVEIL_ACTIVITIES) {
      expect(a.realmId).toBe("thornveil-conservatory");
      expect(a.requiredRounds).toBe(4);
      expect(a.focus.zoom).toBeLessThanOrEqual(MAX_ZOOM);
      expect(Object.keys(thornveilConservatorySpec.views)).toContain(a.id);
    }
  });

  it("raises the entry cap only enough for the gate cinematic", () => {
    expect(thornveilConservatorySpec.entryMaxMs).toBe(THORNVEIL_ENTRY_MAX_MS);
    expect(THORNVEIL_ENTRY_MAX_MS).toBeGreaterThan(MAX_ENTRY_MS);
  });

  it("plays its own music and one quiet bed, all WAV files that exist, with seamless loops (task 5.10)", () => {
    const { audio } = thornveilConservatorySpec.config;
    expect(audio.musicTrack).toBe("/audio/music/thornveil-conservatory.wav");
    expect(audio.ambienceLayers).toEqual([
      "/audio/ambience/thornveil-conservatory/birdsong.wav",
      "/audio/ambience/thornveil-conservatory/water-gentle.wav",
    ]);
    // The restored layer (night-bloom-shimmer) waits for the four-condition listening test (design 9.1).
    expect(thornveilConservatorySpec.restoredAmbience).toBeUndefined();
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
    for (const bed of audio.ambienceLayers)
      expect(peak(wav(bed)), bed).toBeLessThan(music);
    expect(
      peak(wav("/audio/sfx/realm/conservatory-water.wav")),
    ).toBeLessThanOrEqual(music * 0.875);
    for (const p of [audio.musicTrack, ...audio.ambienceLayers]) {
      const b = wav(p);
      expect(
        Math.abs(b.readInt16LE(44) - b.readInt16LE(b.length - 2)) / 32767,
        p,
      ).toBeLessThan(0.02);
    }
  });
});

describe("Thornveil Conservatory colours", () => {
  it("uses the approved design §9.5 Conservatory colours", () => {
    expect(THORNVEIL_PALETTE.emerald).toBe("#2E8F6A");
    expect(THORNVEIL_PALETTE["lavender-muted"]).toBe("#A99BC9");
    expect(THORNVEIL_PALETTE["turquoise-glow"]).toBe("#5FD3C4");
  });

  it("code uses only token and realm palette colours", () => {
    const tokens = new Set(
      [
        ...readFileSync(
          join(ROOT, "src/core/tokens/tokens.ts"),
          "utf8",
        ).matchAll(/#[0-9A-Fa-f]{6}\b/g),
      ].map((m) => m[0].toUpperCase()),
    );
    const allowed = new Set([...THORNVEIL_COLOURS, ...tokens]);
    const code = files(REALM_DIR)
      .filter((f) => /\.(ts|tsx|css)$/.test(f) && !/\.test\.tsx?$/.test(f))
      .map((path) => ({ path, text: readFileSync(path, "utf8") }));
    expect(scanHex(code, allowed).strict).toEqual([]);
  });
});
