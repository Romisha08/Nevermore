import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { mergeProgress } from "@core/progress/mergeProgress";
import { useProgressStore } from "@core/progress/progressStore";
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
import { MAX_CREATIONS_PER_KIND } from "@core/types/progress";
import type { Creation } from "@core/types/progress";
import { MAX_ZOOM } from "@ui/ParallaxStage";
import { MAX_ENTRY_MS } from "@ui/RealmTransitionShell";

import { ALCHEMY_REQUESTS } from "./challenges/ColourAlchemy/content";
import { RECIPES, mix, plateFor, pour } from "./challenges/ColourAlchemy/rules";
import { INVENTION_PROMPTS } from "./challenges/ImpossibleInvention/content";
import {
  EMPTY_BUILD,
  REQUIRED_PARTS,
  attach,
  behaviourOf,
  canActivate,
  decodeParts,
  describeInvention,
  encodeParts,
  motionFor,
  project,
} from "./challenges/ImpossibleInvention/rules";
import type { Build } from "./challenges/ImpossibleInvention/rules";
import {
  EMPTY_DRAFT,
  ROUND_FEATURES,
  blanks,
  describeCreature,
  lookOf,
  offered,
} from "./challenges/PeculiarCreature/rules";
import { barnabyPose } from "./characters/barnabyPose";
import { FINALE_BEATS, PIECE_GAP_MS } from "./components/finaleBeats";
import {
  DEFAULT_CREATURE,
  atelierWorld,
  motionBudget,
  shownCreature,
  shownInvention,
} from "./components/hub/world";
import { ALL_COLOUR_IDS, BOTTLES, COLOURS } from "./content/colours";
import {
  CHARACTER_BUTTON_OFFSET,
  CURIOSITIES,
  FOREGROUND_RECTS,
  HOTSPOT_HIT_DIAMETER,
  HOTSPOTS,
  KEEPER_AT,
} from "./content/layout";
import {
  ACTIVITY_TEXT,
  ALL_ATELIER_LINES,
  FINALE_CAPTIONS,
  GREETING,
  KEEPER,
} from "./content/lines";
import { ATELIER_COLOURS, ATELIER_PALETTE } from "./content/palette";
import { COMPONENTS, MAX_PARTS, SNAP_POINTS } from "./content/parts";
import type { ComponentId } from "./content/parts";
import { ATELIER_ENTRY_MAX_MS } from "./entrance/entranceTimeline";
import { ATELIER_ACTIVITIES, peculiarAtelierSpec } from "./peculiarAtelierSpec";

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

/** Every combination of `size` items from `list`. */
function combinations<T>(list: readonly T[], size: number): T[][] {
  if (size === 0) return [[]];
  return list.flatMap((item, i) =>
    combinations(list.slice(i + 1), size - 1).map((rest) => [item, ...rest]),
  );
}

describe("Peculiar Atelier language (REQ-R04-06, R02-11)", () => {
  it.each(ALL_ATELIER_LINES.map((l) => [l]))(
    '"%s" is kind, short and never mentions a threshold',
    (line) => {
      kind(line);
    },
  );

  it("uses the approved greeting and provisional names (design §7.5)", () => {
    expect(GREETING).toBe(
      "Oh, hello! My ideas are all stuck. Shall we make something?",
    );
    expect(KEEPER).toBe("Barnaby Fizzwick");
    expect(peculiarAtelierSpec.characterName).toBe(KEEPER);
    for (const a of Object.values(ACTIVITY_TEXT))
      expect(wordCount(a.title)).toBeLessThanOrEqual(4);
  });

  it("describes inventions and creatures in kind words", () => {
    for (const parts of [
      ["wings", "spring"],
      ["wheels", "balloon"],
      ["crystal"],
    ] as ComponentId[][])
      kind(describeInvention(parts).replace(", and more", ""));
    expect(
      describeCreature({
        ...EMPTY_DRAFT,
        body: "tall",
        colour: "lavender",
        eyes: "three",
        wings: "butterfly",
        tail: "fluffy",
      }),
    ).toBe(
      "A tall lavender creature with three eyes, butterfly wings and a fluffy tail.",
    );
  });
});

describe("Peculiar Atelier layout (REQ-R02-03, design §5.5)", () => {
  it("keeps the approved hotspots: the workbench, the creature pod and the colour shelf", () => {
    expect(HOTSPOTS).toEqual({
      "impossible-invention": { x: 700, y: 640 },
      "peculiar-creature": { x: 920, y: 600 },
      "colour-alchemy": { x: 810, y: 350 },
    });
  });

  it("the three places and the keeper's button sit apart, clear of the foreground", () => {
    expect(HOTSPOT_HIT_DIAMETER).toBeGreaterThan(MIN_HIT_DIAMETER);
    const circles = [
      ...ATELIER_ACTIVITIES.map((a) => ({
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

  it("has the five design curiosities at their design positions, never overlapping a place or the keeper", () => {
    expect(CURIOSITIES.map((c) => [c.id, c.x, c.y])).toEqual([
      ["weather-vane", 1180, 230],
      ["bell", 400, 330],
      ["sketchbook", 1230, 640],
      ["paint-jar", 330, 700],
      ["balloon-crate", 1020, 720],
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

describe("Peculiar Atelier spec and wiring", () => {
  it("uses exactly the approved activity ids, in design order, each with a view, 4 rounds and a gentle camera", () => {
    expect(ATELIER_ACTIVITIES.map((a) => a.id)).toEqual([
      ...ACTIVITY_IDS["peculiar-atelier"],
    ]);
    for (const a of ATELIER_ACTIVITIES) {
      expect(a.requiredRounds).toBe(4);
      expect(a.focus.zoom).toBeLessThanOrEqual(MAX_ZOOM);
      expect(Object.keys(peculiarAtelierSpec.views)).toContain(a.id);
    }
  });

  it("plugs the PA1 entrance in as the realm's transition, with its own entry cap", () => {
    expect(peculiarAtelierSpec.Transition.name).toBe("AtelierEntrance");
    expect(peculiarAtelierSpec.entryMaxMs).toBe(ATELIER_ENTRY_MAX_MS);
    expect(ATELIER_ENTRY_MAX_MS).toBeGreaterThan(MAX_ENTRY_MS);
  });

  it("plays its own music and one quiet bed, all WAV files that exist, with seamless loops (task 6.10)", () => {
    const { audio } = peculiarAtelierSpec.config;
    expect(audio.musicTrack).toBe("/audio/music/peculiar-atelier.wav");
    expect(audio.ambienceLayers).toEqual([
      "/audio/ambience/peculiar-atelier/mechanical-whirrs.wav",
      "/audio/ambience/peculiar-atelier/magic-sparkles.wav",
    ]);
    expect(peculiarAtelierSpec.restoredAmbience).toBeUndefined();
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
    expect(peak(wav("/audio/sfx/realm/atelier-snap.wav"))).toBeLessThanOrEqual(
      music * 0.875,
    );
    for (const p of [audio.musicTrack, ...audio.ambienceLayers]) {
      const b = wav(p);
      expect(
        Math.abs(b.readInt16LE(44) - b.readInt16LE(b.length - 2)) / 32767,
        p,
      ).toBeLessThan(0.02);
    }
  });

  it("the finale fits inside the 8 s cap, with each caption at least 3 s and the clicks 150 ms apart", () => {
    expect(FINALE_BEATS.hatToss).toBeLessThan(8000);
    expect(FINALE_CAPTIONS.map((c) => c.atMs)).toEqual([1000, 5000]);
    expect(8000 - FINALE_CAPTIONS[1].atMs).toBeGreaterThanOrEqual(3000);
    expect(PIECE_GAP_MS * 2).toBeGreaterThanOrEqual(150);
  });
});

describe("Peculiar Atelier colours", () => {
  it("uses the approved design §9.5 Atelier colours", () => {
    expect(ATELIER_PALETTE["copper-light"]).toBe("#E08A5A");
    expect(ATELIER_PALETTE["paper-cream"]).toBe("#F3E9D0");
  });

  it("code uses only token, realm palette and alchemy content colours", () => {
    const tokens = new Set(
      [
        ...readFileSync(
          join(ROOT, "src/core/tokens/tokens.ts"),
          "utf8",
        ).matchAll(/#[0-9A-Fa-f]{6}\b/g),
      ].map((m) => m[0].toUpperCase()),
    );
    const allowed = new Set([...ATELIER_COLOURS, ...tokens]);
    const code = files(REALM_DIR)
      .filter(
        (f) =>
          /\.(ts|tsx|css)$/.test(f) &&
          !/\.test\.tsx?$/.test(f) &&
          !f.endsWith("colours.ts"),
      )
      .map((path) => ({ path, text: readFileSync(path, "utf8") }));
    expect(scanHex(code, allowed).strict).toEqual([]);
  });

  it("every alchemy colour has a name and a pattern, so no colour stands alone (REQ-R04-08)", () => {
    for (const id of ALL_COLOUR_IDS) {
      expect(COLOURS[id].name.length).toBeGreaterThan(0);
      expect(COLOURS[id].pattern).toBeTruthy();
    }
    expect(new Set(ALL_COLOUR_IDS.map((id) => COLOURS[id].name)).size).toBe(
      ALL_COLOUR_IDS.length,
    );
  });
});

describe("The Colour Alchemy's mixing (design §6.15)", () => {
  it("is symmetric and total over every pair of colours", () => {
    for (const a of ALL_COLOUR_IDS)
      for (const b of ALL_COLOUR_IDS) {
        const ab = mix(a, b);
        expect(ab, `${a}+${b}`).toBe(mix(b, a));
        expect(ALL_COLOUR_IDS, `${a}+${b}`).toContain(ab);
      }
  });

  it("follows the design's rules", () => {
    expect(mix("red", "yellow")).toBe("orange");
    expect(mix("yellow", "blue")).toBe("green");
    expect(mix("red", "blue")).toBe("purple");
    expect(mix("red", "white")).toBe("pink");
    expect(mix("blue", "white")).toBe("light-blue");
    expect(mix("yellow", "white")).toBe("cream");
    expect(mix("orange", "midnight")).toBe("deep-orange");
    for (const c of ALL_COLOUR_IDS) expect(mix(c, c)).toBe(c);
  });

  it("every request can be made, and each recipe makes its colour", () => {
    assertPool(ALCHEMY_REQUESTS, "colour-alchemy");
    for (const tier of [1, 2, 3] as const)
      for (const r of ALCHEMY_REQUESTS[tier]) {
        if (!r.colour) continue;
        const recipe = RECIPES[r.colour];
        expect(recipe, r.id).toBeDefined();
        expect(pour(recipe ?? [])).toBe(r.colour);
      }
    expect(ALCHEMY_REQUESTS[3].some((r) => r.colour === null)).toBe(true);
    expect(plateFor("orange", ["Ruby", "Sunbeam"])).toBe(
      "Orange: Ruby and Sunbeam",
    );
    expect(BOTTLES.map((b) => b.label)).toEqual([
      "Ruby",
      "Sunbeam",
      "Sapphire",
      "Moonmilk",
      "Midnight",
    ]);
  });
});

describe("The Impossible Invention's rules (design §6.13)", () => {
  const ids = COMPONENTS.map((c) => c.id);

  it("has six prompts per tier and asks for 2, 3, then 4 parts", () => {
    assertPool(INVENTION_PROMPTS, "impossible-invention");
    expect(REQUIRED_PARTS).toEqual({ 1: 2, 2: 3, 3: 4 });
    expect(MAX_PARTS).toBe(6);
  });

  it("every combination of 2 parts, and every combination of up to 3, gives one valid behaviour and motion", () => {
    for (const size of [0, 1, 2, 3])
      for (const parts of combinations(ids, size)) {
        const b = behaviourOf(parts);
        expect(b.verbs.length).toBe(new Set(parts).size);
        const m = motionFor(parts);
        for (const track of [m.x, m.y, m.rotate, m.scale]) {
          expect(track).toHaveLength(6);
          for (const v of track) expect(Number.isFinite(v)).toBe(true);
        }
        expect(Math.max(...m.rotate.map(Math.abs))).toBeLessThanOrEqual(10);
        expect(describeInvention(parts)).toMatch(/^Your invention .+\.$/);
      }
  });

  it("samples combinations of 4 to 6 parts, including repeats: always valid, never an error", () => {
    let seed = 7;
    for (let n = 0; n < 400; n++) {
      const size = 4 + (n % 3);
      const parts = Array.from({ length: size }, () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return ids[seed % ids.length];
      });
      expect(() => behaviourOf(parts)).not.toThrow();
      expect(motionFor(parts).y.every(Number.isFinite)).toBe(true);
    }
  });

  it("parts that disagree make a harmless wobble, never an error", () => {
    expect(behaviourOf(["wheels", "balloon"]).wobble).toBe(true);
    expect(behaviourOf(["wheels", "balloon"]).reaction).toBe("wobble");
    expect(behaviourOf(["wings", "spring"]).reaction).toBe("lift-bounce");
  });

  it("the lever wakes any base with enough parts; any combination is accepted", () => {
    let b: Build = { ...EMPTY_BUILD, base: "barrel" };
    expect(canActivate(b, 1)).toBe(false);
    b = attach(attach(b, "top", "wheels"), "left", "wheels");
    expect(canActivate(b, 1)).toBe(true);
    expect(canActivate(b, 2)).toBe(false);
  });

  it("the turntable turns every snap point a quarter at a time", () => {
    expect(project("front", 0)).toMatchObject({ x: 0, z: 1, behind: false });
    expect(project("front", 2)).toMatchObject({ z: -1, behind: true });
    expect(project("right", 1).z).toBe(1);
    for (const s of SNAP_POINTS) expect(project(s, 4)).toEqual(project(s, 0));
  });

  it("saved parts round-trip, and unknown ids from an old save are skipped", () => {
    const b = attach(
      attach({ ...EMPTY_BUILD, base: "body" }, "front", "rocket"),
      "top",
      "propeller",
    );
    expect(decodeParts(encodeParts(b))).toEqual(b.parts);
    expect(
      decodeParts(["front:laser", "nowhere:wings", "balloon", "x"]),
    ).toEqual({ top: "balloon" });
  });
});

describe("Design a Peculiar Creature's rules (design §6.14)", () => {
  it("offers 3, 4, then every choice, with 'none' where a feature may be left out", () => {
    expect(offered("eyes", 1, 0)).toHaveLength(3);
    expect(offered("eyes", 2, 0)).toHaveLength(4);
    expect(offered("eyes", 3, 0)).toHaveLength(6);
    const ears = offered("ears", 1, 0);
    expect(ears[ears.length - 1]?.id).toBe("none");
    expect(offered("name", 3, 0)).toHaveLength(12);
    expect(offered("colour", 3, 0)).toHaveLength(8);
  });

  it("four rounds, and a blank carousel asks gently", () => {
    expect(ROUND_FEATURES).toHaveLength(4);
    expect(blanks(EMPTY_DRAFT, 0)).toEqual(["body", "eyes"]);
    expect(
      blanks({ ...EMPTY_DRAFT, ears: "none", wings: "none", tail: "none" }, 1),
    ).toEqual([]);
  });

  it("a recipe with unknown ids (an old or damaged save) is drawn with friendly defaults", () => {
    const look = lookOf({
      body: "dragon",
      eyes: "fangs",
      ears: "??",
      wings: "none",
      tail: "fluffy",
      colour: "plaid",
      decoration: "sword",
      name: "Zork",
    });
    expect(look).toEqual({
      body: "round",
      eyes: "two",
      ears: "pointy",
      wings: "none",
      tail: "fluffy",
      colour: "lavender",
      decoration: "hat",
      name: "Pip",
    });
  });
});

describe("Atelier progress and the shelf (design §3.3, task 6.11)", () => {
  beforeEach(() => {
    useProgressStore.getState().resetProgress();
  });

  const creature = (n: number): Creation => ({
    kind: "creature",
    id: `c${String(n)}`,
    ...DEFAULT_CREATURE,
  });
  const invention = (n: number): Creation => ({
    kind: "invention",
    id: `i${String(n)}`,
    base: "basket",
    parts: ["top:balloon"],
    name: "The Whizzbang",
  });

  it("keeps at most 12 of each kind, and a full shelf says so", () => {
    const store = useProgressStore.getState();
    for (let n = 0; n < MAX_CREATIONS_PER_KIND; n++)
      expect(store.saveCreation(creature(n))).toBe(true);
    expect(useProgressStore.getState().saveCreation(creature(99))).toBe(false);
    expect(useProgressStore.getState().saveCreation(invention(1))).toBe(true);
    expect(
      useProgressStore
        .getState()
        .creations.filter((c) => c.kind === "creature"),
    ).toHaveLength(MAX_CREATIONS_PER_KIND);
  });

  it("saved creations load back through the existing merge; damaged ones are dropped", () => {
    const current = useProgressStore.getState();
    const merged = mergeProgress(
      {
        creations: [
          creature(1),
          invention(2),
          { kind: "creature", id: "bad" },
          "junk",
        ],
      },
      current,
    );
    expect(merged.creations.map((c) => c.id)).toEqual(["c1", "i2"]);
  });

  it("the hub shows the last saved creation, or a friendly default", () => {
    const session = { lastInvention: null, lastColour: null, hatToss: false };
    expect(shownCreature([])).toEqual(DEFAULT_CREATURE);
    expect(shownInvention([invention(1)], session).parts).toEqual([
      "top:balloon",
    ]);
    expect(
      shownInvention([], {
        ...session,
        lastInvention: { base: "barrel", parts: ["left:wheels"] },
      }),
    ).toEqual({ base: "barrel", parts: ["left:wheels"] });
  });

  it("the world follows progress, and lite and Still keep fewer loops", () => {
    expect(atelierWorld(new Set(), 0)).toEqual({
      inventionFloats: false,
      creaturePeeks: false,
      coloured: false,
      awake: false,
      radiant: false,
    });
    expect(
      atelierWorld(new Set(["colour-alchemy", "peculiar-creature"]), 2),
    ).toMatchObject({
      coloured: true,
      creaturePeeks: true,
      awake: true,
      radiant: false,
    });
    expect(motionBudget("full", true).any).toBe(false);
    expect(motionBudget("lite", false)).toMatchObject({
      airships: 1,
      motes: 3,
    });
  });

  it("Barnaby sketches, slides his glasses, throws his arms up and Whistle puffs (design §7.5)", () => {
    expect(barnabyPose("think").sketching).toBe(true);
    expect(barnabyPose("happy")).toMatchObject({ glassesDown: true, puffs: 2 });
    expect(barnabyPose("celebrate").armsUp).toBe(true);
    expect(barnabyPose("point").whistleCarries).toBe(true);
  });
});
