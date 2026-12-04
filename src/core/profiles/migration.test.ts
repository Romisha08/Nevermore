import { beforeEach, describe, expect, it, vi } from "vitest";

import { mergeProgress } from "@core/progress/mergeProgress";
import {
  initialProgressData,
  useProgressStore,
} from "@core/progress/progressStore";
import { REALM_IDS } from "@core/types";

import { activateProfile, removeExplorer } from "./activeProfile";
import { hasRealProgress, readLegacySave, selectionMode } from "./migration";
import {
  freshDevice,
  mustCreate,
  readSaveState,
  savedFields,
  writeSave,
} from "./profileTestKit";
import { useProfileStore } from "./profileStore";
import { LEGACY_PROGRESS_KEY } from "./types";

// Spec 05 task A5: migration from every kind of save that can exist today.

const emptyRealm = {
  visited: false,
  challengesCompleted: [],
  unlockedAt: null,
};
function realmsWith(over: Record<string, unknown>) {
  const realms: Record<string, unknown> = {};
  for (const id of REALM_IDS) realms[id] = { ...emptyRealm };
  return { ...realms, ...over };
}

/** Saves in the exact shapes Specs 01–04 wrote (same as progressStore*.test.ts). */
const SAVES = {
  spec01: {
    realms: realmsWith({
      "clockwork-crypt": {
        visited: true,
        challengesCompleted: ["count-to-10"],
        unlockedAt: "2026-01-02T03:04:05.000Z",
      },
    }),
  },
  spec0203: {
    realms: realmsWith({
      "whispering-wilds": {
        visited: true,
        challengesCompleted: [],
        unlockedAt: "2026-05-06T07:08:09.000Z",
      },
    }),
    hasSeenOpening: true,
  },
  spec04: {
    realms: realmsWith({
      "peculiar-atelier": {
        visited: true,
        challengesCompleted: ["peculiar-creature"],
        unlockedAt: "2026-11-01T00:00:00.000Z",
      },
    }),
    hasSeenOpening: true,
    activity: {
      "peculiar-atelier": {
        discovered: ["peculiar-creature", "colour-alchemy"],
        rounds: { "colour-alchemy": 2 },
        finaleSeen: false,
      },
    },
    creations: [
      {
        kind: "invention",
        id: "i1",
        name: "Sky Wheel",
        base: "basket",
        parts: ["wings", "wheels"],
      },
    ],
    entranceSeen: { "clockwork-crypt": true },
  },
} as const;

/** What the current build (before Spec 05) loads from the same save. */
function loadedByCurrentBuild(state: unknown) {
  const merged = mergeProgress(state, {
    ...useProgressStore.getInitialState(),
    ...initialProgressData(),
  });
  const { realms, hasSeenOpening, activity, creations, entranceSeen } = merged;
  return JSON.parse(
    JSON.stringify({
      realms,
      hasSeenOpening,
      activity,
      creations,
      entranceSeen,
    }),
  ) as unknown;
}

beforeEach(async () => {
  await freshDevice();
});

describe("hasRealProgress (design §4.1)", () => {
  it("finds real play in every save shape from Specs 01–04", () => {
    for (const save of Object.values(SAVES))
      expect(hasRealProgress(JSON.stringify({ state: save, version: 0 }))).toBe(
        true,
      );
  });

  it.each([
    ["no save", null],
    [
      "only hasSeenOpening",
      JSON.stringify({ state: { hasSeenOpening: true }, version: 0 }),
    ],
    [
      "all defaults",
      JSON.stringify({ state: { realms: realmsWith({}) }, version: 0 }),
    ],
    ["not JSON", "{oops"],
    ["JSON but not a save", "42"],
    [
      "damaged entries only",
      JSON.stringify({
        state: {
          realms: { "hollow-hearth": "broken" },
          creations: [{ kind: "robot" }],
        },
        version: 0,
      }),
    ],
  ])("finds none in %s", (_label, raw) => {
    expect(hasRealProgress(raw)).toBe(false);
  });

  it.each([
    [
      "a discovered activity",
      {
        activity: {
          "midnight-athenaeum": {
            discovered: ["letter-hunt"],
            rounds: {},
            finaleSeen: false,
          },
        },
      },
    ],
    [
      "a round in progress",
      {
        activity: {
          "midnight-athenaeum": {
            discovered: [],
            rounds: { "letter-hunt": 1 },
            finaleSeen: false,
          },
        },
      },
    ],
    [
      "a finale",
      {
        activity: {
          "hollow-hearth": { discovered: [], rounds: {}, finaleSeen: true },
        },
      },
    ],
    ["an entrance", { entranceSeen: { "thornveil-conservatory": true } }],
    [
      "a creation",
      {
        creations: [
          { kind: "invention", id: "i", name: "Bo", base: "basket", parts: [] },
        ],
      },
    ],
  ])("counts %s", (_label, state) => {
    expect(hasRealProgress(JSON.stringify({ state, version: 0 }))).toBe(true);
  });
});

describe("migrating an existing save into the first explorer (REQ-P08)", () => {
  it.each(Object.entries(SAVES))(
    "%s: becomes explorer 1 with exactly the progress the current build loads",
    async (_label, save) => {
      writeSave(LEGACY_PROGRESS_KEY, save);
      const before = readLegacySave();
      expect(selectionMode([], before)).toBe("migrate");

      const first = mustCreate("Ada", "moon");
      expect(first.storageKey).toBe(LEGACY_PROGRESS_KEY);
      expect(
        selectionMode(useProfileStore.getState().profiles, readLegacySave()),
      ).toBe("list");
      expect(readLegacySave()).toBe(before); // creating the explorer did not touch the save

      await activateProfile(first);
      const expected = loadedByCurrentBuild(save) as Record<string, unknown>;
      expect(savedFields()).toEqual({ ...expected, hasSeenOpening: true });
    },
  );

  it("leaves the save byte-for-byte unchanged when a returning player is chosen", async () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec04);
    const before = readLegacySave();
    await activateProfile(mustCreate("Ada", "moon"));
    expect(readLegacySave()).toBe(before);
  });

  it("is safe to run again: no duplicate, no data loss", () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec0203);
    expect(selectionMode([], readLegacySave())).toBe("migrate");
    expect(selectionMode([], readLegacySave())).toBe("migrate"); // e.g. a reload part-way through
    const a = mustCreate("Ada", "moon");
    expect(
      selectionMode(useProfileStore.getState().profiles, readLegacySave()),
    ).toBe("list");
    expect(
      useProfileStore
        .getState()
        .profiles.filter((p) => p.storageKey === LEGACY_PROGRESS_KEY),
    ).toEqual([a]);
  });

  it("offers the save again if its owner record is lost through registry damage, without touching it", () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec01);
    const b = mustCreate("Ben", "star");
    useProfileStore.setState({
      profiles: [{ ...b, storageKey: `${LEGACY_PROGRESS_KEY}:${b.id}` }],
    });
    expect(
      selectionMode(useProfileStore.getState().profiles, readLegacySave()),
    ).toBe("migrate");
  });

  it("with five explorers and an unclaimed save, leaves the save alone and lists the explorers", () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec04);
    const before = readLegacySave();
    const lanterns = ["star", "drop", "leaf", "key", "feather"] as const;
    const five = lanterns.map((l, i) => ({ ...mustCreate(`Kid ${i}`, l) }));
    useProfileStore.setState({
      profiles: five.map((p) => ({
        ...p,
        storageKey: `${LEGACY_PROGRESS_KEY}:${p.id}`,
      })),
    });
    expect(
      selectionMode(useProfileStore.getState().profiles, readLegacySave()),
    ).toBe("list");
    expect(readLegacySave()).toBe(before);
  });
});

describe("empty and damaged saves", () => {
  it("a new device goes straight to creating the first explorer, who owns the original key", async () => {
    expect(selectionMode([], readLegacySave())).toBe("create");
    const a = mustCreate("Ada", "moon");
    expect(a.storageKey).toBe(LEGACY_PROGRESS_KEY);
    await activateProfile(a);
    expect(readSaveState(LEGACY_PROGRESS_KEY)?.hasSeenOpening).toBe(true);
  });

  it("a save with only hasSeenOpening is a normal first visit", () => {
    writeSave(LEGACY_PROGRESS_KEY, { hasSeenOpening: true });
    expect(selectionMode([], readLegacySave())).toBe("create");
  });

  it("an unreadable save is kept aside, never thrown on, and the explorer starts fresh", async () => {
    localStorage.setItem(LEGACY_PROGRESS_KEY, '{"state": {"realms": ');
    expect(selectionMode([], readLegacySave())).toBe("create");
    const a = mustCreate("Ada", "moon");
    await activateProfile(a);
    expect(useProgressStore.getState().realms["whispering-wilds"].visited).toBe(
      false,
    );
    expect(localStorage.getItem(`${LEGACY_PROGRESS_KEY}:unreadable`)).toBe(
      '{"state": {"realms": ',
    );
  });

  it("a damaged registry recovers without deleting any save", async () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec04);
    localStorage.setItem("nevermore-profiles", "{broken");
    const removeSpy = vi.spyOn(Storage.prototype, "removeItem");
    await useProfileStore.persist.rehydrate();
    expect(useProfileStore.getState().profiles).toEqual([]);
    expect(removeSpy).not.toHaveBeenCalled();
    removeSpy.mockRestore();
    expect(localStorage.getItem("nevermore-profiles:unreadable")).toBe(
      "{broken",
    );
    expect(selectionMode([], readLegacySave())).toBe("migrate");
  });
});

describe("rollback to the previous build (REQ-P08-07)", () => {
  it("the first explorer's save stays in the original key and format, readable by the previous build", async () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec04);
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(a);
    useProgressStore.getState().markVisited("hollow-hearth");
    await activateProfile(b);
    useProgressStore.getState().markVisited("midnight-athenaeum");

    const raw = JSON.parse(
      localStorage.getItem(LEGACY_PROGRESS_KEY) ?? "null",
    ) as { state: Record<string, unknown>; version: number };
    expect(raw.version).toBe(0);
    expect(Object.keys(raw.state).sort()).toEqual([
      "activity",
      "creations",
      "entranceSeen",
      "hasSeenOpening",
      "realms",
    ]);
    const old = loadedByCurrentBuild(raw.state) as {
      realms: Record<string, { visited: boolean }>;
      creations: unknown[];
    };
    expect(old.realms["hollow-hearth"].visited).toBe(true);
    expect(old.realms["peculiar-atelier"].visited).toBe(true);
    expect(old.realms["midnight-athenaeum"].visited).toBe(false); // Ben's play is in Ben's key only
    expect(old.creations).toHaveLength(1);
  });

  it("a previous build reloading the original key gets explorer 1, and newer explorers' keys are left in place", async () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec0203);
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(b);
    useProgressStore.getState().markVisited("hollow-hearth");
    await activateProfile(a);
    // The previous build: a fresh store module that knows nothing about profiles.
    vi.resetModules();
    const fresh = await import("@core/progress/progressStore");
    expect(
      fresh.useProgressStore.getState().realms["whispering-wilds"].visited,
    ).toBe(true);
    expect(
      fresh.useProgressStore.getState().realms["hollow-hearth"].visited,
    ).toBe(false);
    expect(localStorage.getItem(b.storageKey)).not.toBeNull();
  });

  it("removing explorers never touches the original key unless its owner is removed", async () => {
    writeSave(LEGACY_PROGRESS_KEY, SAVES.spec04);
    const before = readLegacySave();
    mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await removeExplorer(b.id);
    expect(readLegacySave()).toBe(before);
  });
});
