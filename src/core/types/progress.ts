import type { RealmId } from "./realm";

// ─── Per-realm progress ───────────────────────────────────────────────────────

export interface RealmProgress {
  /** Whether the child has visited this realm at least once */
  visited: boolean;
  /** Array of completed challenge IDs — no duplicates */
  challengesCompleted: string[];
  /** ISO 8601 timestamp of first visit, or null if never visited */
  unlockedAt: string | null;
}

// ─── Full progress state ──────────────────────────────────────────────────────

export type ProgressByRealm = Record<RealmId, RealmProgress>;

// ─── Spec 04: per-activity progress and saved creations ───────────────────────
// Kept as separate top-level fields so saves from Specs 01–03 load unchanged.

export interface RealmActivityProgress {
  /** Activity ids the child has opened at least once */
  discovered: string[];
  /** Activity id -> rounds completed in the current attempt (0 when none) */
  rounds: Record<string, number>;
  /** Whether the realm finale has played once */
  finaleSeen: boolean;
}

export type ActivityByRealm = Record<RealmId, RealmActivityProgress>;

/** A creature from the Peculiar Atelier, stored as a small recipe of part ids. */
export interface SavedCreature {
  kind: "creature";
  id: string;
  body: string;
  eyes: string;
  ears: string;
  wings: string;
  tail: string;
  colour: string;
  decoration: string;
  name: string;
}

/** An invention from the Peculiar Atelier, stored as a small recipe of part ids. */
export interface SavedInvention {
  kind: "invention";
  id: string;
  base: string;
  parts: string[];
  name: string;
}

export type Creation = SavedCreature | SavedInvention;

/** At most this many creations of each kind are kept. */
export const MAX_CREATIONS_PER_KIND = 12;

export interface ProgressState {
  realms: ProgressByRealm;
  /** Spec 04: discovered activities, rounds in progress and finale flag, per realm */
  activity: ActivityByRealm;
  /** Spec 04: saved creatures and inventions, at most 12 of each kind */
  creations: Creation[];
  /** Spec 04 (A8): whether the child has seen each realm's first-entry cinematic. Only the Clockwork Crypt reads it. */
  entranceSeen: Record<RealmId, boolean>;
  /** Records that the cinematic played to its end or was skipped after it started */
  markEntranceSeen: (realmId: RealmId) => void;
  /** Records that an activity has been opened (idempotent) */
  markActivityDiscovered: (realmId: RealmId, activityId: string) => void;
  /**
   * Adds one completed round and returns the new count. When `required` is
   * given and reached, the stored count resets to 0 (the attempt is done).
   */
  recordRound: (
    realmId: RealmId,
    activityId: string,
    required?: number,
  ) => number;
  /** Records that a realm's finale has played */
  markFinaleSeen: (realmId: RealmId) => void;
  /** Saves or replaces a creation by id. Returns false when that kind's shelf is full. */
  saveCreation: (creation: Creation) => boolean;
  /** Removes a creation by id */
  deleteCreation: (id: string) => void;
  /** Resets all realm progress to defaults and clears localStorage */
  resetProgress: () => void;
  /** Marks a realm as visited and records the timestamp */
  markVisited: (realmId: RealmId) => void;
  /** Adds a challenge ID to the completed list (idempotent) */
  completeChallenge: (realmId: RealmId, challengeId: string) => void;
  /** Whether the child has finished the opening once (persisted) */
  hasSeenOpening: boolean;
  /** Records that the opening has been seen */
  markOpeningSeen: () => void;
}
