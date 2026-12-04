import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Creation } from "@core/types";
import { REALM_IDS } from "@core/types";

import { mergeProgress } from "./mergeProgress";
import { useProgressStore } from "./progressStore";

// Spec 04 task 1.2. The Spec 01–03 store tests stay in progressStore.test.ts, untouched.

const STORAGE_KEY = "nevermore-progress";

async function reloadStore() {
  vi.resetModules();
  const fresh = await import("./progressStore");
  return fresh.useProgressStore;
}

const creature = (id: string): Creation => ({
  kind: "creature",
  id,
  name: "Pip",
  body: "round",
  eyes: "three",
  ears: "floppy",
  wings: "none",
  tail: "fluffy",
  colour: "purple",
  decoration: "scarf",
});

const invention = (id: string): Creation => ({
  kind: "invention",
  id,
  name: "Sky Wheel",
  base: "basket",
  parts: ["wings", "wheels"],
});

beforeEach(() => {
  localStorage.clear();
  useProgressStore.getState().resetProgress();
});

describe("progress store, Spec 04 additions", () => {
  it("starts every realm with no discovered activities, no rounds and no finale", () => {
    const { activity, creations } = useProgressStore.getState();
    for (const id of REALM_IDS) {
      expect(activity[id]).toEqual({
        discovered: [],
        rounds: {},
        finaleSeen: false,
      });
    }
    expect(creations).toEqual([]);
  });

  it("marks an activity discovered once", () => {
    const s = useProgressStore.getState();
    s.markActivityDiscovered("whispering-wilds", "firefly-sequence");
    s.markActivityDiscovered("whispering-wilds", "firefly-sequence");
    expect(
      useProgressStore.getState().activity["whispering-wilds"].discovered,
    ).toEqual(["firefly-sequence"]);
  });

  it("counts rounds and resets the count when the required number is reached", () => {
    const s = useProgressStore.getState();
    expect(s.recordRound("clockwork-crypt", "number-bridge", 4)).toBe(1);
    expect(s.recordRound("clockwork-crypt", "number-bridge", 4)).toBe(2);
    expect(
      useProgressStore.getState().activity["clockwork-crypt"].rounds[
        "number-bridge"
      ],
    ).toBe(2);
    s.recordRound("clockwork-crypt", "number-bridge", 4);
    expect(s.recordRound("clockwork-crypt", "number-bridge", 4)).toBe(4);
    expect(
      useProgressStore.getState().activity["clockwork-crypt"].rounds[
        "number-bridge"
      ],
    ).toBe(0);
  });

  it("records the finale once", () => {
    useProgressStore.getState().markFinaleSeen("hollow-hearth");
    expect(
      useProgressStore.getState().activity["hollow-hearth"].finaleSeen,
    ).toBe(true);
    expect(
      useProgressStore.getState().activity["whispering-wilds"].finaleSeen,
    ).toBe(false);
  });

  it("replaces a creation by id and keeps at most 12 of each kind", () => {
    const s = useProgressStore.getState();
    for (let i = 0; i < 12; i++)
      expect(s.saveCreation(creature(`c${i}`))).toBe(true);
    expect(s.saveCreation(creature("c12"))).toBe(false);
    expect(s.saveCreation(invention("i0"))).toBe(true);
    expect(s.saveCreation({ ...creature("c3"), name: "Moss" })).toBe(true);
    const list = useProgressStore.getState().creations;
    expect(list.filter((c) => c.kind === "creature")).toHaveLength(12);
    expect(list.find((c) => c.id === "c3")?.name).toBe("Moss");
    s.deleteCreation("c3");
    expect(
      useProgressStore.getState().creations.some((c) => c.id === "c3"),
    ).toBe(false);
  });

  it("resetProgress clears the new state too", () => {
    const s = useProgressStore.getState();
    s.markActivityDiscovered("peculiar-atelier", "colour-alchemy");
    s.recordRound("peculiar-atelier", "colour-alchemy");
    s.markFinaleSeen("peculiar-atelier");
    s.saveCreation(invention("i1"));
    s.resetProgress();
    const after = useProgressStore.getState();
    expect(after.activity["peculiar-atelier"]).toEqual({
      discovered: [],
      rounds: {},
      finaleSeen: false,
    });
    expect(after.creations).toEqual([]);
  });

  it("survives an application reload", async () => {
    const s = useProgressStore.getState();
    s.markActivityDiscovered("midnight-athenaeum", "letter-hunt");
    s.recordRound("midnight-athenaeum", "letter-hunt");
    s.markFinaleSeen("midnight-athenaeum");
    s.saveCreation(creature("keep"));
    const reloaded = await reloadStore();
    const state = reloaded.getState();
    expect(state.activity["midnight-athenaeum"]).toEqual({
      discovered: ["letter-hunt"],
      rounds: { "letter-hunt": 1 },
      finaleSeen: true,
    });
    expect(state.creations).toEqual([creature("keep")]);
  });
});

describe("loading older saves", () => {
  it("loads a Spec 01 save with new fields defaulted and old fields intact", async () => {
    const realms = useProgressStore.getState().realms;
    const old = {
      ...realms,
      "clockwork-crypt": {
        visited: true,
        challengesCompleted: ["count-to-10"],
        unlockedAt: "2026-01-02T03:04:05.000Z",
      },
    };
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { realms: old }, version: 0 }),
    );
    const state = (await reloadStore()).getState();
    expect(state.realms).toEqual(old);
    expect(state.hasSeenOpening).toBe(false);
    expect(state.activity["clockwork-crypt"]).toEqual({
      discovered: [],
      rounds: {},
      finaleSeen: false,
    });
    expect(state.creations).toEqual([]);
  });

  it("loads a Spec 02/03 save (with hasSeenOpening) unchanged", async () => {
    const realms = { ...useProgressStore.getState().realms };
    realms["whispering-wilds"] = {
      visited: true,
      challengesCompleted: [],
      unlockedAt: "2026-05-06T07:08:09.000Z",
    };
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { realms, hasSeenOpening: true }, version: 0 }),
    );
    const state = (await reloadStore()).getState();
    expect(state.realms).toEqual(realms);
    expect(state.hasSeenOpening).toBe(true);
    expect(state.activity["whispering-wilds"].discovered).toEqual([]);
  });
});

describe("mergeProgress sanitises damaged saves without throwing", () => {
  const current = () => useProgressStore.getState();

  it.each([null, undefined, 42, "text", [], { realms: "nope" }])(
    "handles %j",
    (garbage) => {
      expect(() => mergeProgress(garbage, current())).not.toThrow();
      const merged = mergeProgress(garbage, current());
      for (const id of REALM_IDS)
        expect(Array.isArray(merged.realms[id].challengesCompleted)).toBe(true);
    },
  );

  it("drops unknown activity ids, bad round counts and bad creations", () => {
    const merged = mergeProgress(
      {
        realms: {
          "whispering-wilds": {
            visited: "yes",
            challengesCompleted: ["a", 3, "a"],
            unlockedAt: 7,
          },
        },
        activity: {
          "whispering-wilds": {
            discovered: ["firefly-sequence", "letter-hunt", 5],
            rounds: {
              "firefly-sequence": 2,
              "lost-forest-paths": -1,
              "ancient-tree-riddles": 1.5,
              "letter-hunt": 1,
            },
            finaleSeen: "true",
          },
          "hollow-hearth": "broken",
        },
        creations: [
          creature("ok"),
          creature("ok"),
          { kind: "creature", id: "x" },
          { kind: "robot", id: "y", name: "Bo" },
          { ...invention("i"), parts: ["a", "b", "c", "d", "e", "f", "g"] },
          { ...creature("long"), name: "x".repeat(41) },
          invention("fine"),
        ],
      },
      current(),
    );
    expect(merged.realms["whispering-wilds"]).toEqual({
      visited: false,
      challengesCompleted: ["a"],
      unlockedAt: null,
    });
    expect(merged.activity["whispering-wilds"]).toEqual({
      discovered: ["firefly-sequence"],
      rounds: { "firefly-sequence": 2 },
      finaleSeen: false,
    });
    expect(merged.activity["hollow-hearth"]).toEqual({
      discovered: [],
      rounds: {},
      finaleSeen: false,
    });
    expect(merged.creations.map((c) => c.id)).toEqual(["ok", "fine"]);
  });

  it("keeps no more than 12 creations of each kind from a save", () => {
    const many = Array.from({ length: 20 }, (_, i) => creature(`c${i}`));
    const merged = mergeProgress({ creations: many }, current());
    expect(merged.creations).toHaveLength(12);
  });
});

describe("Atlas contract", () => {
  it("no Atlas file reads the new Spec 04 progress fields", () => {
    const dir = resolve(process.cwd(), "src/scenes/Atlas");
    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(n)) files.push(p);
      }
    };
    walk(dir);
    for (const f of files) {
      const text = readFileSync(f, "utf8");
      for (const field of [
        "recordRound",
        "markActivityDiscovered",
        "finaleSeen",
        "creations",
      ])
        expect(text, `${f} reads ${field}`).not.toContain(field);
    }
  });
});
