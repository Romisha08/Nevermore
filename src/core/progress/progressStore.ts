import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  ActivityByRealm,
  Creation,
  ProgressByRealm,
  ProgressState,
  RealmActivityProgress,
  RealmProgress,
} from "@core/types";
import { MAX_CREATIONS_PER_KIND, REALM_IDS } from "@core/types";
import type { RealmId } from "@core/types/realm";
// Deep import on purpose: the profiles barrel imports this store, so importing
// the barrel here would create a cycle. safeStorage depends on nothing in core.
import { createProgressStorage } from "@core/profiles/safeStorage";

import { mergeProgress } from "./mergeProgress";

// ─── Default State ────────────────────────────────────────────────────────────

const defaultRealmProgress: RealmProgress = {
  visited: false,
  challengesCompleted: [],
  unlockedAt: null,
};

function buildInitialRealmsState(): ProgressByRealm {
  const acc: Partial<ProgressByRealm> = {};
  for (const id of REALM_IDS) {
    acc[id] = { ...defaultRealmProgress };
  }
  return acc as ProgressByRealm;
}

export function emptyActivityProgress(): RealmActivityProgress {
  return { discovered: [], rounds: {}, finaleSeen: false };
}

export function buildInitialActivityState(): ActivityByRealm {
  const acc: Partial<ActivityByRealm> = {};
  for (const id of REALM_IDS) acc[id] = emptyActivityProgress();
  return acc as ActivityByRealm;
}

export function buildInitialEntranceSeen(): Record<RealmId, boolean> {
  const acc: Partial<Record<RealmId, boolean>> = {};
  for (const id of REALM_IDS) acc[id] = false;
  return acc as Record<RealmId, boolean>;
}

const initialRealmsState = buildInitialRealmsState();

/** Spec 05: fresh defaults for every saved field, built anew on each call. */
export function initialProgressData(): Pick<
  ProgressState,
  "realms" | "hasSeenOpening" | "activity" | "creations" | "entranceSeen"
> {
  return {
    realms: buildInitialRealmsState(),
    hasSeenOpening: false,
    activity: buildInitialActivityState(),
    creations: [],
    entranceSeen: buildInitialEntranceSeen(),
  };
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => {
      /** Replace one realm's activity progress. */
      const patchActivity = (
        realmId: RealmId,
        patch: (current: RealmActivityProgress) => RealmActivityProgress,
      ) => {
        set((state) => ({
          activity: {
            ...state.activity,
            [realmId]: patch(state.activity[realmId]),
          },
        }));
      };

      return {
        realms: initialRealmsState,
        hasSeenOpening: false,
        activity: buildInitialActivityState(),
        creations: [],
        entranceSeen: buildInitialEntranceSeen(),

        resetProgress: () => {
          set({
            realms: buildInitialRealmsState(),
            hasSeenOpening: false,
            activity: buildInitialActivityState(),
            creations: [],
            entranceSeen: buildInitialEntranceSeen(),
          });
        },

        markEntranceSeen: (realmId: RealmId) => {
          if (get().entranceSeen[realmId]) return;
          set((state) => ({
            entranceSeen: { ...state.entranceSeen, [realmId]: true },
          }));
        },

        markOpeningSeen: () => {
          set({ hasSeenOpening: true });
        },

        markVisited: (realmId: RealmId) => {
          set((state) => ({
            realms: {
              ...state.realms,
              [realmId]: {
                ...state.realms[realmId],
                visited: true,
                unlockedAt:
                  state.realms[realmId].unlockedAt ?? new Date().toISOString(),
              },
            },
          }));
        },

        completeChallenge: (realmId: RealmId, challengeId: string) => {
          set((state) => ({
            realms: {
              ...state.realms,
              [realmId]: {
                ...state.realms[realmId],
                challengesCompleted: [
                  ...new Set([
                    ...state.realms[realmId].challengesCompleted,
                    challengeId,
                  ]),
                ],
              },
            },
          }));
        },

        markActivityDiscovered: (realmId, activityId) => {
          if (get().activity[realmId].discovered.includes(activityId)) return;
          patchActivity(realmId, (a) => ({
            ...a,
            discovered: [...a.discovered, activityId],
          }));
        },

        recordRound: (realmId, activityId, required) => {
          const next = (get().activity[realmId].rounds[activityId] ?? 0) + 1;
          const done = required !== undefined && next >= required;
          patchActivity(realmId, (a) => ({
            ...a,
            rounds: { ...a.rounds, [activityId]: done ? 0 : next },
          }));
          return next;
        },

        markFinaleSeen: (realmId) => {
          if (get().activity[realmId].finaleSeen) return;
          patchActivity(realmId, (a) => ({ ...a, finaleSeen: true }));
        },

        saveCreation: (creation: Creation) => {
          const list = get().creations;
          const existing = list.findIndex((c) => c.id === creation.id);
          if (existing >= 0) {
            set({
              creations: list.map((c, i) => (i === existing ? creation : c)),
            });
            return true;
          }
          const sameKind = list.filter((c) => c.kind === creation.kind).length;
          // A full shelf is never silently emptied: the caller decides what to do.
          if (sameKind >= MAX_CREATIONS_PER_KIND) return false;
          set({ creations: [...list, creation] });
          return true;
        },

        deleteCreation: (id: string) => {
          set((state) => ({
            creations: state.creations.filter((c) => c.id !== id),
          }));
        },
      };
    },
    {
      // Spec 05: the explorer who owns the original save keeps this key; other
      // explorers re-point the store at their own key (core/profiles/binding.ts).
      name: "nevermore-progress",
      // Spec 05: parse-safe, and silent while an explorer switch is loading.
      storage: createProgressStorage(() => localStorage),
      // Spec 04: a sanitising merge, so old or damaged saves never break a realm.
      // Spec 05: missing parts fall back to fresh defaults, never to the
      // previous explorer's progress (REQ-P07-04).
      merge: (persisted, current) =>
        mergeProgress(persisted, { ...current, ...initialProgressData() }),
    },
  ),
);
