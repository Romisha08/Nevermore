import { useEffect, useRef, useState } from "react";

import { useProgressStore } from "@core/progress/progressStore";
import { useRealmMotion } from "@core/realm/hooks/useRealmMotion";
import type { RealmTransitionProps } from "@core/realm/types";

import { birdsMayCross, decideCryptEntry, shouldMarkSeen } from "../entrance/entranceDecision";
import type { EntryMode } from "../entrance/entranceDecision";
import { CinematicEntrance } from "./CinematicEntrance";
import { cryptSession } from "./cryptSession";
import { ThroughTheClockwork } from "./ThroughTheClockwork";

const REALM = "clockwork-crypt";
/**
 * The shell's cap for the Crypt's entry (REQ-R13-08): up to 2 s for the entrance to be ready,
 * about 7 s of cinematic, and a little margin. The CSS version ends itself at 2.2 s.
 */
export const CRYPT_ENTRY_MAX_MS = 9500;

/**
 * The Crypt's entry (design 5.3.3, 5.3.10, task 4.5a). Decides once, at mount: the 0.4 s fade
 * (Still scene, reduced motion), the 2.2 s CSS "Through the clockwork" (repeat entries and every
 * REQ-R13-09 fallback) or the first-entry cinematic. The shell's own listeners end it on any
 * press or key. `entranceSeen` is written only when the cinematic was on screen and was played
 * to the end or skipped, never for a fallback, a failure or a reload part-way through.
 */
export function CryptEntrance({ still, onDone }: RealmTransitionProps) {
  const { lite } = useRealmMotion();
  const [decision] = useState(() => decideCryptEntry({ seen: useProgressStore.getState().entranceSeen[REALM], still, lite }));
  const [mode, setMode] = useState<EntryMode>(decision.mode);
  const shown = useRef(false);
  const failed = useRef(false);
  const revealed = useRef(false);

  useEffect(() => {
    cryptSession.begin();
  }, []);

  // The shell unmounts the entry when it ends, for whatever reason: mark it seen and hand off.
  useEffect(
    () => () => {
      if (!shouldMarkSeen(decision, shown.current, failed.current)) return;
      useProgressStore.getState().markEntranceSeen(REALM);
      if (!revealed.current) cryptSession.startReveal(birdsMayCross(false, false, false), performance.now());
    },
    [decision],
  );

  if (mode === "fade") return <ThroughTheClockwork still onDone={onDone} />;
  if (mode === "css") return <ThroughTheClockwork still={false} onDone={onDone} />;
  return (
    <CinematicEntrance
      onShown={() => {
        shown.current = true;
      }}
      onReveal={() => {
        revealed.current = true;
        cryptSession.startReveal(birdsMayCross(false, false, false), performance.now());
      }}
      onEnd={(why) => {
        if (why !== "done") failed.current = true;
        onDone();
      }}
      onFallback={() => {
        setMode("css");
      }}
      onSkip={onDone}
    />
  );
}
