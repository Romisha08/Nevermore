import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { ACTIVITY_IDS } from "@core/realm/activityIds";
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
import { EMOTIONS } from "@ui/ExpressionRig";
import { MAX_ZOOM } from "@ui/ParallaxStage";
import { MAX_ENTRY_MS } from "@ui/RealmTransitionShell";

import { CAST, VILLAGER_IDS } from "./characters/cast";
import { KINDNESS_PROBLEMS } from "./challenges/KindnessChoice/content";
import { SHOES_SITUATIONS } from "./challenges/WalkInTheirShoes/content";
import { FEELING_SCENES } from "./challenges/WhatAreTheyFeeling/content";
import { isPlausible, tokensAt } from "./challenges/WhatAreTheyFeeling/rules";
import {
  CHARACTER_BUTTON_OFFSET,
  CURIOSITIES,
  FOREGROUND_RECTS,
  HOTSPOT_HIT_DIAMETER,
  HOTSPOTS,
  TOBIAS_AT,
} from "./content/layout";
import {
  ACTIVITY_TEXT,
  ALL_HEARTH_LINES,
  GREETING,
  HOST,
} from "./content/lines";
import { HEARTH_COLOURS, HEARTH_PALETTE } from "./content/palette";
import {
  ENTRANCE_CAPTIONS,
  HEARTH_ENTRY_MAX_MS,
  SCENE_LABEL,
} from "./entrance";
import { HEARTH_ACTIVITIES, hollowHearthSpec } from "./hollowHearthSpec";

const ROOT = resolve(import.meta.dirname, "../../..");
const REALM_DIR = resolve(import.meta.dirname);
const TIERS = [1, 2, 3] as const;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

/** No judgement words: a response is never labelled good, bad, right or wrong (Phase 7 acceptance). */
const JUDGEMENT =
  /\b(good(?! evening)|bad|right|wrong|best|worst|correct|naughty)\b/i;
/** No fear, harm, bullying or family conflict in any situation (Phase 7 acceptance). */
const UNSAFE =
  /\b(scar(y|ed)|afraid|fright\w*|hurt|harm|injur\w*|bull(y|ies|ied|ying)|hit|fight\w*|punch\w*|shout\w*|divorce|argu\w*|cry(ing)?|tears?|monster|dark(ness)?)\b/i;

const kind = (line: string) => {
  expect(findForbidden(line), line).toEqual([]);
  expect(findThresholdPhrases(line), line).toEqual([]);
  expect(wordCount(line), line).toBeLessThanOrEqual(MAX_LINE_WORDS);
  expect(line, line).not.toMatch(JUDGEMENT);
  expect(line, line).not.toMatch(UNSAFE);
};

const feelingLines = TIERS.flatMap((t) =>
  FEELING_SCENES[t].flatMap((s) => [
    s.description,
    ...Object.values(s.looks),
    ...Object.values(s.plausible),
  ]),
);
const shoesLines = TIERS.flatMap((t) =>
  SHOES_SITUATIONS[t].flatMap((s) => [
    ...s.strip,
    s.a.sees,
    s.b.sees,
    ...s.a.thoughts.map((x) => x.text),
    ...s.b.thoughts.map((x) => x.text),
    ...s.responses.flatMap((r) => [r.text, r.outcome]),
  ]),
);
const kindnessLines = TIERS.flatMap((t) =>
  KINDNESS_PROBLEMS[t].flatMap((p) => [
    p.description,
    ...p.friends.map((f) => f.line),
    ...p.responses.flatMap((r) => [r.text, r.outcome]),
  ]),
);

describe("Hollow Hearth language (REQ-R04-06, R02-11)", () => {
  it.each(
    [...ALL_HEARTH_LINES, ...ENTRANCE_CAPTIONS.map((c) => c.text)].map((l) => [
      l,
    ]),
  )('"%s" is kind, short and never mentions a threshold', (line) => {
    kind(line);
  });

  it.each([...feelingLines, ...shoesLines, ...kindnessLines].map((l) => [l]))(
    'content line "%s" is kind and safe',
    (line) => {
      kind(line);
    },
  );

  it("the entrance label describes approaching the mansion, never going inside it (decision B1)", () => {
    expect(SCENE_LABEL).not.toMatch(/\binside\b|\benter/i);
  });

  it("activity titles have 4 words or fewer, and the host keeps his provisional name (design §7.6)", () => {
    for (const a of Object.values(ACTIVITY_TEXT))
      expect(wordCount(a.title)).toBeLessThanOrEqual(4);
    expect(HOST).toBe("Tobias");
    expect(GREETING).toBe(
      "Good evening, little friend. The village needs some warm light.",
    );
    expect(hollowHearthSpec.characterName).toBe(HOST);
  });
});

describe("Hollow Hearth layout (REQ-R02-03, design §5.6)", () => {
  it("keeps the approved hotspots", () => {
    expect(HOTSPOTS).toEqual({
      "what-are-they-feeling": { x: 700, y: 600 },
      "walk-in-their-shoes": { x: 920, y: 640 },
      "kindness-choice": { x: 810, y: 380 },
    });
  });

  it("the three hotspots and Tobias’s button sit in the central column, apart, clear of the foreground", () => {
    expect(HOTSPOT_HIT_DIAMETER).toBeGreaterThan(MIN_HIT_DIAMETER);
    const circles = [
      ...HEARTH_ACTIVITIES.map((a) => ({
        id: a.id,
        x: a.hotspot.x,
        y: a.hotspot.y,
        diameter: a.hotspot.diameter,
      })),
      {
        id: "tobias",
        x: TOBIAS_AT.x,
        y: TOBIAS_AT.y - CHARACTER_BUTTON_OFFSET,
      },
    ];
    expect(hotspotLayoutProblems(circles, FOREGROUND_RECTS)).toEqual([]);
  });

  it("has the five design curiosities, never overlapping a hotspot or Tobias (the fountain moved, see layout.ts)", () => {
    expect(CURIOSITIES.map((c) => [c.id, c.x, c.y])).toEqual([
      ["fountain", 1080, 600],
      ["cat", 360, 380],
      ["gate", 1220, 640],
      ["clock", 800, 130],
      ["flower-box", 500, 700],
    ]);
    const tobias = { x: TOBIAS_AT.x, y: TOBIAS_AT.y - CHARACTER_BUTTON_OFFSET };
    for (const c of CURIOSITIES) {
      kind(c.reaction);
      for (const h of Object.values(HOTSPOTS))
        expect(Math.hypot(c.x - h.x, c.y - h.y), c.id).toBeGreaterThanOrEqual(
          (MIN_HIT_DIAMETER + HOTSPOT_HIT_DIAMETER) / 2,
        );
      expect(
        Math.hypot(c.x - tobias.x, c.y - tobias.y),
        c.id,
      ).toBeGreaterThanOrEqual(MIN_HIT_DIAMETER);
    }
  });
});

describe("Hollow Hearth spec and progress wiring", () => {
  it("uses exactly the approved activity ids, in design order, each with a view, 4 rounds and a gentle camera", () => {
    expect(HEARTH_ACTIVITIES.map((a) => a.id)).toEqual([
      ...ACTIVITY_IDS["hollow-hearth"],
    ]);
    for (const a of HEARTH_ACTIVITIES) {
      expect(a.realmId).toBe("hollow-hearth");
      expect(a.requiredRounds).toBe(4);
      expect(a.focus.zoom).toBeLessThanOrEqual(MAX_ZOOM);
      expect(Object.keys(hollowHearthSpec.views)).toContain(a.id);
    }
  });

  it("raises the entry cap for this realm only, to the cinematic plus 1 s (HH1, now 15 s)", () => {
    expect(hollowHearthSpec.entryMaxMs).toBe(HEARTH_ENTRY_MAX_MS);
    expect(HEARTH_ENTRY_MAX_MS).toBe(15_000);
    expect(MAX_ENTRY_MS).toBe(2500);
  });

  it("keeps the rose-and-amber identity, and plays the village wind as its one bed, never the fireplace (B4)", () => {
    const { config } = hollowHearthSpec;
    expect(config.colorPalette).toEqual({
      primary: "#8B2252",
      accent: "#FFCF7A",
      surface: "#1A0810",
      text: "#F5EDD6",
    });
    expect(config.audio.ambienceLayers[0]).toMatch(/village-wind/);
    expect(config.audio.ambienceLayers[1]).toMatch(/fireplace/);
  });
});

describe("Hollow Hearth content (design §6.16–6.18; release condition REQ-R19 pending)", () => {
  it("every pool has at least 6 items per tier, with no repeated id", () => {
    assertPool(FEELING_SCENES, "what-are-they-feeling");
    assertPool(SHOES_SITUATIONS, "walk-in-their-shoes");
    assertPool(KINDNESS_PROBLEMS, "kindness-choice");
  });

  it("every feeling moment supports at least one offered feeling, and the least likely one is offered but not supported", () => {
    for (const tier of TIERS)
      for (const s of FEELING_SCENES[tier]) {
        expect(s.tokens.length, s.id).toBe(tier === 1 ? 3 : 4);
        const plausible = Object.keys(s.plausible);
        expect(plausible.length, s.id).toBeGreaterThanOrEqual(1);
        expect(plausible.length, s.id).toBeLessThanOrEqual(3);
        for (const p of plausible) expect(s.tokens, s.id).toContain(p);
        expect(s.tokens, s.id).toContain(s.leastLikely);
        expect(isPlausible(s, s.leastLikely), s.id).toBe(false);
        expect(tokensAt(s, 3), s.id).not.toContain(s.leastLikely);
        if (tier === 3)
          expect(plausible.length, s.id).toBeGreaterThanOrEqual(2);
      }
  });

  it("every situation offers two sides, kind thoughts and three kind responses; tier 1 two thoughts, then three", () => {
    for (const tier of TIERS)
      for (const s of SHOES_SITUATIONS[tier]) {
        expect(s.a.villager, s.id).not.toBe(s.b.villager);
        for (const side of [s.a, s.b])
          expect(side.thoughts.length, s.id).toBe(tier === 1 ? 2 : 3);
        expect(s.responses).toHaveLength(3);
      }
  });

  it("every problem has friends to hear and kind responses; tier 2 has three friends, tier 3 needs a second kind way", () => {
    for (const tier of TIERS)
      for (const p of KINDNESS_PROBLEMS[tier]) {
        expect(p.friends.length, p.id).toBe(tier === 2 ? 3 : 2);
        expect(p.responses.length, p.id).toBeGreaterThanOrEqual(3);
        expect(p.responses.length, p.id).toBeLessThanOrEqual(4);
        expect(new Set(p.responses.map((r) => r.way)).size, p.id).toBe(
          p.responses.length,
        );
        expect(Boolean(p.needsTwo), p.id).toBe(tier === 3);
      }
  });

  it("the cast mixes ages, and every feeling is shared among several villagers (distribution)", () => {
    expect(new Set(VILLAGER_IDS.map((id) => CAST[id].age))).toEqual(
      new Set(["child", "adult", "elder"]),
    );
    const byFeeling = new Map<string, Set<string>>();
    const add = (feeling: string, who: string) => {
      byFeeling.set(feeling, (byFeeling.get(feeling) ?? new Set()).add(who));
    };
    for (const tier of TIERS) {
      for (const s of FEELING_SCENES[tier])
        for (const f of Object.keys(s.plausible)) add(f, s.villager);
      for (const s of SHOES_SITUATIONS[tier])
        for (const side of [s.a, s.b])
          for (const t of side.thoughts) add(t.feeling, side.villager);
    }
    for (const e of EMOTIONS)
      expect(byFeeling.get(e)?.size ?? 0, e).toBeGreaterThanOrEqual(2);
    // Every villager feels several different things, so no one is tied to one emotion.
    for (const id of VILLAGER_IDS) {
      const theirs = [...byFeeling.entries()].filter(([, who]) =>
        who.has(id),
      ).length;
      expect(theirs, id).toBeGreaterThanOrEqual(4);
    }
    // Feeling moments are spread across all five villagers.
    const scenesBy = new Set(
      TIERS.flatMap((t) => FEELING_SCENES[t].map((s) => s.villager)),
    );
    expect(scenesBy.size).toBe(VILLAGER_IDS.length);
  });
});

describe("Hollow Hearth colours", () => {
  it("uses the approved design §9.5 Hearth colour and the four approved entrance tokens", () => {
    expect(HEARTH_PALETTE["dusk-blue"]).toBe("#3A4E78");
    const tokens = readFileSync(
      join(ROOT, "src/core/tokens/tokens.ts"),
      "utf8",
    );
    for (const [name, hex] of [
      ["EMERALD", "#176B52"],
      ["BLUE", "#286B9B"],
      ["TEAL", "#173D4A"],
      ["NAVY", "#101D32"],
    ])
      expect(tokens).toMatch(
        new RegExp(`export const COLOR_REALM_HEARTH_${name} = ["']${hex}["']`),
      );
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
    const allowed = new Set([...HEARTH_COLOURS, ...tokens]);
    // realm.config.ts holds the unchanged rose-and-amber identity, checked on its own above.
    const code = files(REALM_DIR)
      .filter(
        (f) =>
          /\.(ts|tsx|css)$/.test(f) &&
          !/\.test\.tsx?$/.test(f) &&
          !f.endsWith("realm.config.ts"),
      )
      .map((path) => ({ path, text: readFileSync(path, "utf8") }));
    expect(scanHex(code, allowed).strict).toEqual([]);
  });
});
