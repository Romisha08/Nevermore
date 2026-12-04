import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useProgress } from "@/hooks/useProgress";

import { useProgressStore } from "./progressStore";

const STORAGE_KEY = "nevermore-progress";

/** Simulate an application reload: a brand-new store module reads localStorage. */
async function reloadStore() {
  vi.resetModules();
  const fresh = await import("./progressStore");
  return fresh.useProgressStore;
}

// Reset store state before each test
beforeEach(() => {
  useProgressStore.getState().resetProgress();
});

describe("progressStore", () => {
  it("initialises with all realms unvisited", () => {
    const { realms } = useProgressStore.getState();
    for (const realm of Object.values(realms)) {
      expect(realm.visited).toBe(false);
      expect(realm.challengesCompleted).toEqual([]);
      expect(realm.unlockedAt).toBeNull();
    }
  });

  it("markVisited sets visited to true and sets unlockedAt", () => {
    const before = new Date().toISOString();
    useProgressStore.getState().markVisited("whispering-wilds");
    const realm = useProgressStore.getState().realms["whispering-wilds"];

    expect(realm.visited).toBe(true);
    expect(realm.unlockedAt).not.toBeNull();
    expect((realm.unlockedAt ?? "") >= before).toBe(true);
  });

  it("completeChallenge adds the ID to challengesCompleted", () => {
    useProgressStore
      .getState()
      .completeChallenge("clockwork-crypt", "count-to-10");
    const realm = useProgressStore.getState().realms["clockwork-crypt"];

    expect(realm.challengesCompleted).toContain("count-to-10");
  });

  it("completeChallenge does not duplicate an ID", () => {
    useProgressStore
      .getState()
      .completeChallenge("clockwork-crypt", "count-to-10");
    useProgressStore
      .getState()
      .completeChallenge("clockwork-crypt", "count-to-10");
    const realm = useProgressStore.getState().realms["clockwork-crypt"];

    expect(realm.challengesCompleted.length).toBe(1);
  });

  it("resetProgress returns all realms to default state", () => {
    useProgressStore.getState().markVisited("hollow-hearth");
    useProgressStore
      .getState()
      .completeChallenge("hollow-hearth", "kindness-quest");
    useProgressStore.getState().resetProgress();

    const realm = useProgressStore.getState().realms["hollow-hearth"];
    expect(realm.visited).toBe(false);
    expect(realm.challengesCompleted).toEqual([]);
    expect(realm.unlockedAt).toBeNull();
  });
});

describe("hasSeenOpening (Spec 02)", () => {
  it("defaults to false", () => {
    expect(useProgressStore.getState().hasSeenOpening).toBe(false);
  });

  it("markOpeningSeen sets the flag", () => {
    useProgressStore.getState().markOpeningSeen();
    expect(useProgressStore.getState().hasSeenOpening).toBe(true);
  });

  it("resetProgress clears the flag", () => {
    useProgressStore.getState().markOpeningSeen();
    useProgressStore.getState().resetProgress();
    expect(useProgressStore.getState().hasSeenOpening).toBe(false);
  });

  it("stays true after an application reload", async () => {
    useProgressStore.getState().markOpeningSeen();

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    const stored = JSON.parse(raw ?? "{}") as {
      state?: { hasSeenOpening?: boolean };
    };
    expect(stored.state?.hasSeenOpening).toBe(true);

    const reloaded = await reloadStore();
    expect(reloaded.getState().hasSeenOpening).toBe(true);
  });

  it("loads a Spec 01 save without the field as false", async () => {
    const spec01Realms = useProgressStore.getState().realms;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { realms: spec01Realms }, version: 0 }),
    );

    const reloaded = await reloadStore();
    expect(reloaded.getState().hasSeenOpening).toBe(false);
    expect(reloaded.getState().realms).toEqual(spec01Realms);
  });

  it("is exposed through useProgress", () => {
    const { result } = renderHook(() => useProgress());
    expect(result.current.hasSeenOpening).toBe(false);

    act(() => {
      result.current.markOpeningSeen();
    });
    expect(result.current.hasSeenOpening).toBe(true);
  });
});
