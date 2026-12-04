import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** One story beat: the scene enters `phase` at `at` ms after start(). */
export interface Beat<P extends string> {
  readonly phase: P;
  readonly at: number;
}

export interface SceneSequence<P extends string> {
  /** Current phase */
  phase: P;
  /** Every phase reached so far, including the current one */
  elapsedPhases: ReadonlySet<P>;
  /** Whether start() or skipTo() has been called */
  started: boolean;
  /** Begin the timeline from the first beat. Calling it again does nothing. */
  start: () => void;
  /** Jump to `phase`, mark every earlier phase as reached, cancel pending beats */
  skipTo: (phase: P) => void;
  /** Move to `phase` now (manual advance), cancelling pending beats */
  goTo: (phase: P) => void;
}

interface SequenceState<P extends string> {
  phase: P;
  elapsed: ReadonlySet<P>;
}

/**
 * Timed story beats for a scene (design §5.1). Holds no audio or DOM logic:
 * it only says which phase the scene is in. Every timer is cleared on skip,
 * on manual advance and on unmount.
 */
export function useSceneSequence<P extends string>(
  initial: P,
  beats: readonly Beat<P>[],
): SceneSequence<P> {
  // Phase order: the initial phase, then each beat in the order given.
  const order = useMemo<readonly P[]>(() => {
    const phases: P[] = [initial];
    for (const beat of beats) {
      if (!phases.includes(beat.phase)) phases.push(beat.phase);
    }
    return phases;
  }, [initial, beats]);

  const [sequence, setSequence] = useState<SequenceState<P>>(() => ({
    phase: initial,
    elapsed: new Set([initial]),
  }));
  const [started, setStarted] = useState(false);

  const startedRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) clearTimeout(timer);
    timersRef.current = [];
  }, []);

  // Enter `phase`; mark it and every phase before it in `order` as reached.
  const reach = useCallback(
    (phase: P) => {
      setSequence((prev) => {
        const elapsed = new Set(prev.elapsed);
        const index = order.indexOf(phase);
        if (index >= 0) {
          for (const earlier of order.slice(0, index + 1)) elapsed.add(earlier);
        } else {
          elapsed.add(phase);
        }
        return { phase, elapsed };
      });
    },
    [order],
  );

  const markStarted = useCallback(() => {
    startedRef.current = true;
    setStarted(true);
  }, []);

  const start = useCallback(() => {
    if (startedRef.current) return;
    markStarted();
    for (const beat of beats) {
      if (beat.at <= 0) {
        reach(beat.phase);
      } else {
        timersRef.current.push(
          setTimeout(() => {
            reach(beat.phase);
          }, beat.at),
        );
      }
    }
  }, [beats, markStarted, reach]);

  const skipTo = useCallback(
    (phase: P) => {
      clearTimers();
      markStarted();
      reach(phase);
    },
    [clearTimers, markStarted, reach],
  );

  const goTo = useCallback(
    (phase: P) => {
      clearTimers();
      reach(phase);
    },
    [clearTimers, reach],
  );

  // Clear every pending beat when the scene unmounts. Clearing also allows
  // start() to schedule again: React StrictMode (dev) unmounts and remounts
  // effects once, and a start() from a mount effect must survive that.
  useEffect(
    () => () => {
      clearTimers();
      startedRef.current = false;
    },
    [clearTimers],
  );

  return {
    phase: sequence.phase,
    elapsedPhases: sequence.elapsed,
    started,
    start,
    skipTo,
    goTo,
  };
}
