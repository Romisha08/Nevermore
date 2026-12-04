import { useEffect } from "react";
import { motion } from "framer-motion";
import type { CharacterProps, FinaleProps, RealmTransitionProps } from "@core/realm/types";

// Task 4.1 stand-ins, so the valley can be reviewed inside the shell before
// the parts that belong to later tasks exist. Each one is deliberately plain.
// Spec 4: task 4.4 replaces StandInCharacter with Tick-Tock.
// Spec 4: task 4.5 replaces StandInTransition with "Through the clockwork" (and 4.5a adds the cinematic).
// Spec 4: task 4.9 replaces StandInFinale with the Clockhouse finale.

export const STAND_IN_ENTRY_MS = 400;

/** Draws nothing: the shell's character button still works and carries the name. */
export function StandInCharacter({ pose }: CharacterProps) {
  return <span aria-hidden="true" data-character="tick-tock-stand-in" data-pose={pose} />;
}

/** A 0.4 s fade from the night-deep veil (the same as Still scene's fade). */
export function StandInTransition({ onDone }: RealmTransitionProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, STAND_IN_ENTRY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [onDone]);
  return (
    <motion.div
      data-crypt-entry="stand-in"
      className="absolute inset-0 bg-night-deep"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: STAND_IN_ENTRY_MS / 1000 }}
    />
  );
}

/** Shows nothing of its own: FinaleLayer supplies the captions and the time cap. */
export function StandInFinale({ still }: FinaleProps) {
  return <div aria-hidden="true" data-crypt-finale="stand-in" data-still={String(still)} />;
}
