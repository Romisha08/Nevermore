import { create } from "zustand";

import { useProgressStore } from "@core/progress/progressStore";

import { bindProgressStore, boundProgressKey, settleBindings } from "./binding";
import { useProfileStore } from "./profileStore";
import { setNoExplorerLock } from "./safeStorage";
import {
  clearSessionProfile,
  getSessionProfile,
  setSessionProfile,
} from "./session";
import type { ProfileRecord } from "./types";
import { LEGACY_PROGRESS_KEY, UNREADABLE_SUFFIX } from "./types";

/** `idle`: nothing loaded yet for `id`; `switching`: loading; `ready`: the store holds `id`'s progress. */
export type ActiveStatus = "idle" | "switching" | "ready";

export interface ActiveProfileState {
  id: string | null;
  status: ActiveStatus;
}

/** Not persisted: the session choice lives in sessionStorage (session.ts). */
export const useActiveProfile = create<ActiveProfileState>()(() => ({
  id: getSessionProfile(),
  status: "idle",
}));

function mostRecent(
  profiles: readonly ProfileRecord[],
): ProfileRecord | undefined {
  return [...profiles].sort(
    (a, b) => Date.parse(b.lastPlayedAt) - Date.parse(a.lastPlayedAt),
  )[0];
}

/**
 * Before anyone is chosen, show the most recent explorer's progress read-only,
 * so the Opening still offers "Continue to the Atlas" (REQ-P08-06).
 */
function bindIdle(): Promise<boolean> {
  const recent = mostRecent(useProfileStore.getState().profiles);
  return bindProgressStore(recent ? recent.storageKey : LEGACY_PROGRESS_KEY);
}

/**
 * Chooses an explorer: loads their progress, then marks them ready. Resolves
 * false if another choice (or ending the turn) replaced this one meanwhile.
 */
export async function activateProfile(
  profile: ProfileRecord,
): Promise<boolean> {
  useActiveProfile.setState({ id: profile.id, status: "switching" });
  setNoExplorerLock(true);
  const latest = await bindProgressStore(profile.storageKey);
  if (
    !latest ||
    useActiveProfile.getState().id !== profile.id ||
    boundProgressKey() !== profile.storageKey
  )
    return false;
  setNoExplorerLock(false);
  // REQ-P08-06: whoever reached the Atlas has seen the opening. Only written when
  // it changes, so a migrated save is not rewritten just by being chosen.
  const progress = useProgressStore.getState();
  if (!progress.hasSeenOpening) progress.markOpeningSeen();
  setSessionProfile(profile.id);
  useProfileStore.getState().touchProfile(profile.id);
  useActiveProfile.setState({ status: "ready" });
  return true;
}

/** Ends the current explorer's turn: the next arrival at the Atlas asks again (REQ-P01-06). */
export function clearActiveProfile(): void {
  setNoExplorerLock(true);
  clearSessionProfile();
  useActiveProfile.setState({ id: null, status: "idle" });
}

/**
 * Removes one explorer and erases only their progress (REQ-P06-05). If the
 * store is bound to that key, it is re-pointed first (with writes locked), so
 * a late write can never recreate the erased save.
 */
export async function removeExplorer(id: string): Promise<boolean> {
  const profile = useProfileStore.getState().profiles.find((p) => p.id === id);
  if (!profile) return false;
  if (useActiveProfile.getState().id === id) clearActiveProfile();
  const wasBound = boundProgressKey() === profile.storageKey;
  if (wasBound) setNoExplorerLock(true);
  try {
    localStorage.removeItem(profile.storageKey);
    localStorage.removeItem(profile.storageKey + UNREADABLE_SUFFIX);
  } catch {
    // Storage unavailable: the record is still removed below.
  }
  useProfileStore.getState().removeRecord(id);
  if (wasBound) await bindIdle();
  return true;
}

/** Test helper: forgets the session choice and re-points the store at the original key. */
export async function resetProfileSessionForTests(): Promise<void> {
  clearActiveProfile();
  await bindProgressStore(LEGACY_PROGRESS_KEY);
  await settleBindings();
}

// Start-up: until an explorer is chosen (or restored from this session by the
// gate), no progress is written, and the store shows the most recent explorer.
setNoExplorerLock(true);
if (useActiveProfile.getState().id === null) void bindIdle();
