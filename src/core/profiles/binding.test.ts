import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createJSONStorage } from "zustand/middleware";
import type { StateStorage } from "zustand/middleware";

import { useProgressStore } from "@core/progress/progressStore";
import type { Creation } from "@core/types";

import {
  activateProfile,
  clearActiveProfile,
  removeExplorer,
  useActiveProfile,
} from "./activeProfile";
import { bindProgressStore, boundProgressKey, settleBindings } from "./binding";
import {
  freshDevice,
  mustCreate,
  readSaveState,
  savedFields,
  writeSave,
} from "./profileTestKit";
import { useProfileStore } from "./profileStore";
import {
  areProgressWritesLocked,
  createProgressStorage,
  setNoExplorerLock,
} from "./safeStorage";
import { getSessionProfile } from "./session";
import { LEGACY_PROGRESS_KEY, UNREADABLE_SUFFIX } from "./types";

// Spec 05 task A4: isolation between explorers, written before the UI.

const creature: Creation = {
  kind: "creature",
  id: "c1",
  name: "Pip",
  body: "round",
  eyes: "three",
  ears: "floppy",
  wings: "none",
  tail: "fluffy",
  colour: "purple",
  decoration: "scarf",
};

/** Plays a little as the current explorer, touching every kind of saved progress. */
function playAsA(): void {
  const s = useProgressStore.getState();
  s.markVisited("whispering-wilds");
  s.completeChallenge("whispering-wilds", "firefly-sequence");
  s.markActivityDiscovered("whispering-wilds", "lost-forest-paths");
  s.recordRound("whispering-wilds", "lost-forest-paths", 4);
  s.markFinaleSeen("whispering-wilds");
  s.markEntranceSeen("clockwork-crypt");
  s.saveCreation(creature);
}

beforeEach(async () => {
  await freshDevice();
});

afterEach(async () => {
  useProgressStore.persist.setOptions({
    storage: createProgressStorage(() => localStorage),
  });
  await settleBindings();
});

describe("Zustand persist behaviour the design relies on (design §3.2)", () => {
  // Unguarded storage (no Spec 05 locks), so these test Zustand itself.
  function countingStorage() {
    const writes: string[] = [];
    const backing: StateStorage = {
      getItem: (k) => localStorage.getItem(k),
      setItem: (k, v) => {
        writes.push(k);
        localStorage.setItem(k, v);
      },
      removeItem: (k) => {
        localStorage.removeItem(k);
      },
    };
    useProgressStore.persist.setOptions({
      storage: createJSONStorage(() => backing),
    });
    return writes;
  }

  it("reads the new key after setOptions + rehydrate, and loading writes nothing", async () => {
    writeSave("k:one", {
      hasSeenOpening: true,
      realms: {
        "hollow-hearth": {
          visited: true,
          challengesCompleted: [],
          unlockedAt: null,
        },
      },
    });
    const writes = countingStorage();
    await bindProgressStore("k:one");
    expect(boundProgressKey()).toBe("k:one");
    expect(useProgressStore.getState().realms["hollow-hearth"].visited).toBe(
      true,
    );
    expect(writes).toEqual([]);
  });

  it("leaves an empty key empty when loading it, with defaults in memory", async () => {
    const a = mustCreate("Ada", "moon");
    await activateProfile(a);
    playAsA();
    const writes = countingStorage();
    await bindProgressStore("k:empty");
    expect(writes).toEqual([]);
    expect(localStorage.getItem("k:empty")).toBeNull();
    expect(useProgressStore.getState().realms["whispering-wilds"].visited).toBe(
      false,
    );
    expect(useProgressStore.getState().creations).toEqual([]);
  });

  it("writes only to the key bound at the time of the write", async () => {
    const writes = countingStorage();
    await bindProgressStore("k:two");
    setNoExplorerLock(false);
    useProgressStore.getState().markVisited("hollow-hearth");
    expect(writes).toEqual(["k:two"]);
  });
});

describe("switching explorers keeps progress separate (REQ-P07-03, P07-04)", () => {
  it("A → B → A gives each explorer only their own progress", async () => {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(a);
    playAsA();
    const aFields = savedFields();
    const aSaved = localStorage.getItem(a.storageKey);

    await activateProfile(b);
    const bStart = savedFields();
    expect(bStart.creations).toEqual([]);
    expect(useProgressStore.getState().realms["whispering-wilds"].visited).toBe(
      false,
    );
    expect(useProgressStore.getState().entranceSeen["clockwork-crypt"]).toBe(
      false,
    );
    expect(
      useProgressStore.getState().activity["whispering-wilds"].finaleSeen,
    ).toBe(false);
    useProgressStore.getState().markVisited("hollow-hearth");
    expect(localStorage.getItem(a.storageKey)).toBe(aSaved);

    await activateProfile(a);
    expect(savedFields()).toEqual(aFields);
    expect(useProgressStore.getState().realms["hollow-hearth"].visited).toBe(
      false,
    );
    expect(
      (
        readSaveState(b.storageKey)?.realms as Record<
          string,
          { visited: boolean }
        >
      )["hollow-hearth"].visited,
    ).toBe(true);
  });

  it("applies the 12-per-kind creation limit to each explorer separately", async () => {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(a);
    for (let i = 0; i < 12; i++)
      expect(
        useProgressStore.getState().saveCreation({ ...creature, id: `a${i}` }),
      ).toBe(true);
    expect(
      useProgressStore.getState().saveCreation({ ...creature, id: "a12" }),
    ).toBe(false);
    await activateProfile(b);
    expect(
      useProgressStore.getState().saveCreation({ ...creature, id: "b0" }),
    ).toBe(true);
  });

  it("never shows the previous explorer's values when the next save is partial", async () => {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(a);
    playAsA();
    writeSave(b.storageKey, {
      hasSeenOpening: true,
      realms: {
        "hollow-hearth": {
          visited: true,
          challengesCompleted: ["x"],
          unlockedAt: null,
        },
      },
    });
    await activateProfile(b);
    const s = useProgressStore.getState();
    expect(s.realms["hollow-hearth"].visited).toBe(true);
    expect(s.realms["whispering-wilds"]).toEqual({
      visited: false,
      challengesCompleted: [],
      unlockedAt: null,
    });
    expect(s.creations).toEqual([]);
    expect(s.entranceSeen["clockwork-crypt"]).toBe(false);
  });

  it("reads an unreadable save as empty, keeps a copy aside, and shows nothing from the previous explorer", async () => {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(a);
    playAsA();
    localStorage.setItem(b.storageKey, "{not json");
    await activateProfile(b);
    expect(useProgressStore.getState().realms["whispering-wilds"].visited).toBe(
      false,
    );
    expect(useProgressStore.getState().creations).toEqual([]);
    expect(localStorage.getItem(b.storageKey + UNREADABLE_SUFFIX)).toBe(
      "{not json",
    );
  });

  it("resetProgress resets only the active explorer", async () => {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(a);
    playAsA();
    const aSaved = localStorage.getItem(a.storageKey);
    await activateProfile(b);
    useProgressStore.getState().markVisited("hollow-hearth");
    useProgressStore.getState().resetProgress();
    expect(localStorage.getItem(a.storageKey)).toBe(aSaved);
    expect(
      (
        readSaveState(b.storageKey)?.realms as Record<
          string,
          { visited: boolean }
        >
      )["hollow-hearth"].visited,
    ).toBe(false);
  });

  it("records the opening as seen for a chosen explorer and remembers them for the session", async () => {
    const a = mustCreate("Ada", "moon");
    await activateProfile(a);
    expect(readSaveState(a.storageKey)?.hasSeenOpening).toBe(true);
    expect(getSessionProfile()).toBe(a.id);
    expect(useActiveProfile.getState()).toEqual({ id: a.id, status: "ready" });
  });

  it("writes nothing while no explorer is chosen", async () => {
    const a = mustCreate("Ada", "moon");
    await activateProfile(a);
    const saved = localStorage.getItem(a.storageKey);
    clearActiveProfile();
    expect(areProgressWritesLocked()).toBe(true);
    useProgressStore.getState().markVisited("clockwork-crypt");
    useProgressStore.getState().markOpeningSeen();
    expect(localStorage.getItem(a.storageKey)).toBe(saved);
  });
});

/** localStorage behind a delay, so rehydration is truly asynchronous. */
function delayedBacking(delayFor: (key: string) => number): StateStorage {
  return {
    getItem: (key) =>
      new Promise((resolve) => {
        setTimeout(() => {
          resolve(localStorage.getItem(key));
        }, delayFor(key));
      }),
    setItem: (key, value) => {
      localStorage.setItem(key, value);
    },
    removeItem: (key) => {
      localStorage.removeItem(key);
    },
  };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("isolation while rehydration is asynchronous", () => {
  async function threeExplorers() {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    const c = mustCreate("Cy", "drop");
    const visit = (
      id: "whispering-wilds" | "midnight-athenaeum" | "hollow-hearth",
    ) => ({
      hasSeenOpening: true,
      realms: {
        [id]: { visited: true, challengesCompleted: [], unlockedAt: null },
      },
    });
    writeSave(a.storageKey, visit("whispering-wilds"));
    writeSave(b.storageKey, visit("midnight-athenaeum"));
    writeSave(c.storageKey, visit("hollow-hearth"));
    await activateProfile(a);
    const snapshot = () =>
      [a, b, c].map((p) => localStorage.getItem(p.storageKey));
    return { a, b, c, snapshot };
  }

  it("drops actions taken while the next save is still loading, so no save is written with the wrong data", async () => {
    const { b, snapshot } = await threeExplorers();
    const before = snapshot();
    useProgressStore.persist.setOptions({
      storage: createProgressStorage(() => delayedBacking(() => 30)),
    });
    const pending = activateProfile(b);
    expect(areProgressWritesLocked()).toBe(true);
    useProgressStore.getState().markVisited("clockwork-crypt"); // A's in-memory state, mid-switch
    expect(snapshot()).toEqual(before);
    expect(await pending).toBe(true);
    expect(
      useProgressStore.getState().realms["midnight-athenaeum"].visited,
    ).toBe(true);
    expect(useProgressStore.getState().realms["whispering-wilds"].visited).toBe(
      false,
    );
    expect(useProgressStore.getState().realms["clockwork-crypt"].visited).toBe(
      false,
    );
    expect(snapshot()).toEqual(before);
    expect(areProgressWritesLocked()).toBe(false);
  });

  it("rapid A → B → C choices end on C with every save untouched", async () => {
    const { a, b, c, snapshot } = await threeExplorers();
    const before = snapshot();
    useProgressStore.persist.setOptions({
      storage: createProgressStorage(() => delayedBacking(() => 15)),
    });
    const results = await Promise.all([
      activateProfile(a),
      activateProfile(b),
      activateProfile(c),
    ]);
    expect(results).toEqual([false, false, true]);
    expect(useActiveProfile.getState()).toEqual({ id: c.id, status: "ready" });
    expect(getSessionProfile()).toBe(c.id);
    expect(boundProgressKey()).toBe(c.storageKey);
    expect(useProgressStore.getState().realms["hollow-hearth"].visited).toBe(
      true,
    );
    expect(useProgressStore.getState().realms["whispering-wilds"].visited).toBe(
      false,
    );
    expect(snapshot()).toEqual(before);
  });

  it("a slow load that started first can never land after a faster, newer one", async () => {
    const { b, c, snapshot } = await threeExplorers();
    const before = snapshot();
    useProgressStore.persist.setOptions({
      storage: createProgressStorage(() =>
        delayedBacking((key) => (key === b.storageKey ? 60 : 5)),
      ),
    });
    const slowB = activateProfile(b);
    await wait(10); // B's load is now in flight
    const fastC = activateProfile(c);
    expect(await slowB).toBe(false);
    expect(await fastC).toBe(true);
    await wait(80);
    expect(boundProgressKey()).toBe(c.storageKey);
    expect(useProgressStore.getState().realms["hollow-hearth"].visited).toBe(
      true,
    );
    expect(
      useProgressStore.getState().realms["midnight-athenaeum"].visited,
    ).toBe(false);
    expect(snapshot()).toEqual(before);
  });

  it("ending the turn during a load leaves nobody chosen and nothing written", async () => {
    const { b, snapshot } = await threeExplorers();
    const before = snapshot();
    useProgressStore.persist.setOptions({
      storage: createProgressStorage(() => delayedBacking(() => 20)),
    });
    const pending = activateProfile(b);
    clearActiveProfile();
    expect(await pending).toBe(false);
    expect(useActiveProfile.getState().id).toBeNull();
    useProgressStore.getState().markVisited("clockwork-crypt");
    expect(snapshot()).toEqual(before);
  });
});

describe("removing an explorer erases only their data (REQ-P06-05, P06-06)", () => {
  it("removes the chosen explorer's save and backup, and nobody else's", async () => {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    const c = mustCreate("Cy", "drop");
    for (const p of [a, c]) {
      await activateProfile(p);
      playAsA();
    }
    await activateProfile(b);
    useProgressStore.getState().markVisited("hollow-hearth");
    localStorage.setItem(b.storageKey + UNREADABLE_SUFFIX, "old");
    const others = [
      localStorage.getItem(a.storageKey),
      localStorage.getItem(c.storageKey),
      localStorage.getItem("unrelated"),
    ];

    expect(await removeExplorer(b.id)).toBe(true);
    expect(localStorage.getItem(b.storageKey)).toBeNull();
    expect(localStorage.getItem(b.storageKey + UNREADABLE_SUFFIX)).toBeNull();
    expect([
      localStorage.getItem(a.storageKey),
      localStorage.getItem(c.storageKey),
      localStorage.getItem("unrelated"),
    ]).toEqual(others);
    expect(useProfileStore.getState().profiles.map((p) => p.name)).toEqual([
      "Ada",
      "Cy",
    ]);
    expect(useActiveProfile.getState().id).toBeNull();
    expect(getSessionProfile()).toBeNull();

    // A late action cannot recreate the erased save or change anyone else's.
    expect(boundProgressKey()).not.toBe(b.storageKey);
    useProgressStore.getState().markVisited("clockwork-crypt");
    expect(localStorage.getItem(b.storageKey)).toBeNull();
    expect([
      localStorage.getItem(a.storageKey),
      localStorage.getItem(c.storageKey),
      localStorage.getItem("unrelated"),
    ]).toEqual(others);
  });

  it("removing the owner of the original key leaves the other explorers untouched", async () => {
    const a = mustCreate("Ada", "moon");
    const b = mustCreate("Ben", "star");
    await activateProfile(b);
    playAsA();
    const bSaved = localStorage.getItem(b.storageKey);
    await activateProfile(a);
    clearActiveProfile();
    expect(await removeExplorer(a.id)).toBe(true);
    expect(localStorage.getItem(LEGACY_PROGRESS_KEY)).toBeNull();
    expect(localStorage.getItem(b.storageKey)).toBe(bSaved);
    expect(await removeExplorer("missing")).toBe(false);
  });
});
