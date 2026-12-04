import { isActivityOf } from "@core/realm/activityIds";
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

// ═══════════════════════════════════════════════════════════════════════════
// Spec 04 persist merge (design §3.3). Pure and total: whatever is in
// localStorage, the result is a well-formed ProgressState. Valid saves from
// Specs 01–03 come back unchanged; new fields get their defaults; damaged
// entries are dropped rather than thrown on.
// ═══════════════════════════════════════════════════════════════════════════

const MAX_TEXT = 40;
const MAX_PARTS = 6;
const MAX_ROUNDS = 5;

type Loose = Record<string, unknown>;

function isObject(value: unknown): value is Loose {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isShortText(value: unknown): value is string {
  return (
    typeof value === "string" && value.length > 0 && value.length <= MAX_TEXT
  );
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];
}

function realmEntry(value: unknown, fallback: RealmProgress): RealmProgress {
  if (!isObject(value)) return fallback;
  return {
    visited:
      typeof value.visited === "boolean" ? value.visited : fallback.visited,
    challengesCompleted: [...new Set(stringList(value.challengesCompleted))],
    unlockedAt: typeof value.unlockedAt === "string" ? value.unlockedAt : null,
  };
}

function activityEntry(
  realmId: RealmId,
  value: unknown,
): RealmActivityProgress {
  if (!isObject(value))
    return { discovered: [], rounds: {}, finaleSeen: false };
  const discovered = [...new Set(stringList(value.discovered))].filter((id) =>
    isActivityOf(realmId, id),
  );
  const rounds: Record<string, number> = {};
  if (isObject(value.rounds)) {
    for (const [id, count] of Object.entries(value.rounds)) {
      if (!isActivityOf(realmId, id)) continue;
      if (
        typeof count === "number" &&
        Number.isInteger(count) &&
        count >= 0 &&
        count <= MAX_ROUNDS
      )
        rounds[id] = count;
    }
  }
  return { discovered, rounds, finaleSeen: value.finaleSeen === true };
}

function creation(value: unknown): Creation | null {
  if (!isObject(value) || !isShortText(value.id) || !isShortText(value.name))
    return null;
  if (value.kind === "creature") {
    const fields = [
      "body",
      "eyes",
      "ears",
      "wings",
      "tail",
      "colour",
      "decoration",
    ] as const;
    if (!fields.every((f) => isShortText(value[f]))) return null;
    return {
      kind: "creature",
      id: value.id,
      name: value.name,
      body: value.body as string,
      eyes: value.eyes as string,
      ears: value.ears as string,
      wings: value.wings as string,
      tail: value.tail as string,
      colour: value.colour as string,
      decoration: value.decoration as string,
    };
  }
  if (value.kind === "invention") {
    if (!isShortText(value.base) || !Array.isArray(value.parts)) return null;
    const parts = value.parts.filter(isShortText);
    if (parts.length !== value.parts.length || parts.length > MAX_PARTS)
      return null;
    return {
      kind: "invention",
      id: value.id,
      name: value.name,
      base: value.base,
      parts,
    };
  }
  return null;
}

function creations(value: unknown): Creation[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const perKind = { creature: 0, invention: 0 };
  const out: Creation[] = [];
  for (const raw of value) {
    const c = creation(raw);
    if (!c || seen.has(c.id) || perKind[c.kind] >= MAX_CREATIONS_PER_KIND)
      continue;
    seen.add(c.id);
    perKind[c.kind] += 1;
    out.push(c);
  }
  return out;
}

/** Only an exact `true` counts; a missing or damaged key means the cinematic has not been seen. */
function entranceSeenFrom(value: unknown): Record<RealmId, boolean> {
  const saved = isObject(value) ? value : {};
  const out: Partial<Record<RealmId, boolean>> = {};
  for (const id of REALM_IDS) out[id] = saved[id] === true;
  return out as Record<RealmId, boolean>;
}

/** The persist `merge`: fills missing keys, drops damaged ones, never throws. */
export function mergeProgress(
  persisted: unknown,
  current: ProgressState,
): ProgressState {
  if (!isObject(persisted)) return current;
  const savedRealms = isObject(persisted.realms) ? persisted.realms : {};
  const savedActivity = isObject(persisted.activity) ? persisted.activity : {};
  const realms: Partial<ProgressByRealm> = {};
  const activity: Partial<ActivityByRealm> = {};
  for (const id of REALM_IDS) {
    realms[id] = realmEntry(savedRealms[id], current.realms[id]);
    activity[id] = activityEntry(id, savedActivity[id]);
  }
  return {
    ...current,
    realms: realms as ProgressByRealm,
    hasSeenOpening: persisted.hasSeenOpening === true,
    activity: activity as ActivityByRealm,
    creations: creations(persisted.creations),
    entranceSeen: entranceSeenFrom(persisted.entranceSeen),
  };
}
