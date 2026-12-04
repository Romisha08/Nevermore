import { beforeEach, describe, expect, expectTypeOf, it } from "vitest";

import { mergeProgress } from "@core/progress/mergeProgress";
import { useProgressStore } from "@core/progress/progressStore";
import type { RealmActivityProgress, RealmProgress } from "@core/types";
import { REALM_IDS } from "@core/types";

// Task 4.5a (REQ-R13-17, R13-21, design 5.3.10): the top-level `entranceSeen` flag, its
// migration from older saves and its behaviour in the store.

const fresh = () => useProgressStore.getState();
const allFalse = Object.fromEntries(REALM_IDS.map((id) => [id, false]));

beforeEach(() => {
  useProgressStore.getState().resetProgress();
});

describe("entranceSeen migration (mergeProgress)", () => {
  const spec01 = { realms: { "clockwork-crypt": { visited: true, challengesCompleted: [], unlockedAt: "2026-01-01T00:00:00.000Z" } } };
  const spec02 = { ...spec01, hasSeenOpening: true };
  const spec03 = { ...spec02, realms: { ...spec01.realms, "whispering-wilds": { visited: true, challengesCompleted: [], unlockedAt: null } } };
  const phase12 = {
    ...spec03,
    activity: { "whispering-wilds": { discovered: ["lost-forest-paths"], rounds: { "lost-forest-paths": 2 }, finaleSeen: false } },
    creations: [],
  };

  it.each([
    ["Spec 01", spec01],
    ["Spec 02", spec02],
    ["Spec 03", spec03],
    ["Spec 04 phases 1 and 2", phase12],
  ])("a %s save loads with entranceSeen all false and older fields intact", (_name, saved) => {
    const merged = mergeProgress(saved, fresh());
    expect(merged.entranceSeen).toEqual(allFalse);
    expect(merged.realms["clockwork-crypt"].visited).toBe(true);
    expect(merged.realms["clockwork-crypt"].unlockedAt).toBe("2026-01-01T00:00:00.000Z");
    if ("hasSeenOpening" in saved) expect(merged.hasSeenOpening).toBe(true);
    if ("activity" in saved) expect(merged.activity["whispering-wilds"].rounds["lost-forest-paths"]).toBe(2);
  });

  it.each([
    ["null", null],
    ["a string", "yes"],
    ["an array", [true]],
    ["a non-boolean value", { "clockwork-crypt": "yes" }],
    ["a number", { "clockwork-crypt": 1 }],
  ])("sanitises %s to false and never throws", (_name, value) => {
    expect(() => mergeProgress({ entranceSeen: value }, fresh())).not.toThrow();
    expect(mergeProgress({ entranceSeen: value }, fresh()).entranceSeen).toEqual(allFalse);
  });

  it("keeps a saved true and drops unknown realm ids", () => {
    const merged = mergeProgress({ entranceSeen: { "clockwork-crypt": true, "made-up-realm": true } }, fresh());
    expect(merged.entranceSeen["clockwork-crypt"]).toBe(true);
    expect(Object.keys(merged.entranceSeen).sort()).toEqual([...REALM_IDS].sort());
  });
});

describe("entranceSeen in the store", () => {
  it("starts false for all six realms and is set only for the realm named", () => {
    expect(fresh().entranceSeen).toEqual(allFalse);
    fresh().markEntranceSeen("clockwork-crypt");
    expect(fresh().entranceSeen["clockwork-crypt"]).toBe(true);
    for (const id of REALM_IDS.filter((r) => r !== "clockwork-crypt")) expect(fresh().entranceSeen[id], id).toBe(false);
  });

  it("is cleared by resetProgress, so the cinematic plays again", () => {
    fresh().markEntranceSeen("clockwork-crypt");
    fresh().resetProgress();
    expect(fresh().entranceSeen["clockwork-crypt"]).toBe(false);
  });

  it("leaves RealmProgress and RealmActivityProgress unchanged (key sets)", () => {
    expectTypeOf<keyof RealmProgress>().toEqualTypeOf<"visited" | "challengesCompleted" | "unlockedAt">();
    expectTypeOf<keyof RealmActivityProgress>().toEqualTypeOf<"discovered" | "rounds" | "finaleSeen">();
    expect(Object.keys(fresh().realms["clockwork-crypt"]).sort()).toEqual(["challengesCompleted", "unlockedAt", "visited"]);
    expect(Object.keys(fresh().activity["clockwork-crypt"]).sort()).toEqual(["discovered", "finaleSeen", "rounds"]);
  });
});
