import { useProgressStore } from "@core/progress/progressStore";
import type {
  ActivityByRealm,
  Creation,
  ProgressByRealm,
} from "@core/types/progress";
import type { RealmId } from "@core/types/realm";

export interface UseProgressReturn {
  realms: ProgressByRealm;
  resetProgress: () => void;
  markVisited: (realmId: RealmId) => void;
  completeChallenge: (realmId: RealmId, challengeId: string) => void;
  hasSeenOpening: boolean;
  markOpeningSeen: () => void;
  // Spec 04
  activity: ActivityByRealm;
  creations: Creation[];
  markActivityDiscovered: (realmId: RealmId, activityId: string) => void;
  recordRound: (
    realmId: RealmId,
    activityId: string,
    required?: number,
  ) => number;
  markFinaleSeen: (realmId: RealmId) => void;
  saveCreation: (creation: Creation) => boolean;
  deleteCreation: (id: string) => void;
}

/**
 * React hook for accessing and updating realm progress.
 * Uses individual Zustand selectors to prevent unnecessary re-renders.
 */
export function useProgress(): UseProgressReturn {
  const realms = useProgressStore((s) => s.realms);
  const resetProgress = useProgressStore((s) => s.resetProgress);
  const markVisited = useProgressStore((s) => s.markVisited);
  const completeChallenge = useProgressStore((s) => s.completeChallenge);
  const hasSeenOpening = useProgressStore((s) => s.hasSeenOpening);
  const markOpeningSeen = useProgressStore((s) => s.markOpeningSeen);
  const activity = useProgressStore((s) => s.activity);
  const creations = useProgressStore((s) => s.creations);
  const markActivityDiscovered = useProgressStore(
    (s) => s.markActivityDiscovered,
  );
  const recordRound = useProgressStore((s) => s.recordRound);
  const markFinaleSeen = useProgressStore((s) => s.markFinaleSeen);
  const saveCreation = useProgressStore((s) => s.saveCreation);
  const deleteCreation = useProgressStore((s) => s.deleteCreation);

  return {
    realms,
    resetProgress,
    markVisited,
    completeChallenge,
    hasSeenOpening,
    markOpeningSeen,
    activity,
    creations,
    markActivityDiscovered,
    recordRound,
    markFinaleSeen,
    saveCreation,
    deleteCreation,
  };
}
