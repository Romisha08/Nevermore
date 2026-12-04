import { useCallback, useEffect, useRef, useState } from "react";

import type { MorrowMood } from "@ui/Morrow";
import { useAudio } from "@/hooks/useAudio";

import {
  hasWelcomeEnded,
  markWelcomeEnded,
  useAtlasUiStore,
} from "../atlasUiStore";
import {
  CASTLE_LINES,
  ENTER_LINE,
  HELP_LINE,
  HELP_ZOOM_LINE,
  WELCOME_LINES,
} from "../morrowAtlasDialogue";

/** The welcome starts once the world has settled (design §15.1). */
export const WELCOME_DELAY_MS = 1200;
/** Length of Morrow's speaking bob. */
export const SPEAKING_MS = 600;

export type GuideState =
  | { kind: "quiet" }
  | { kind: "welcome"; step: number }
  | { kind: "line"; text: string; seq: number };

export interface MorrowGuide {
  state: GuideState;
  mood: MorrowMood;
  /** The text Morrow is saying now, or '' (the dialogue live region stays mounted). */
  spoken: string;
  next: () => void;
  /** "Okay!" or "Skip": the welcome ends and does not return this session. */
  endWelcome: () => void;
  /** Anything else the child does on the map: ends the welcome, clears a line. */
  interrupt: () => void;
  castle: () => void;
  help: (zoomShown: boolean) => void;
  enter: () => void;
}

/**
 * Morrow on the Atlas (design §15.1). He speaks only when the child does
 * something: "Next", the castle, Morrow or "Help", or "Enter". Never on a
 * timer, never when a kingdom is selected. The welcome plays once per session,
 * and only while no kingdom has ever been entered.
 */
export function useMorrowGuide(anyVisited: boolean): MorrowGuide {
  const { playSfx } = useAudio();
  const nextCastleLine = useAtlasUiStore((s) => s.nextCastleLine);
  const [eligible] = useState(() => !anyVisited && !hasWelcomeEnded());
  const [state, setState] = useState<GuideState>({ kind: "quiet" });
  const [mood, setMood] = useState<MorrowMood>("idle");
  const moodTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const seq = useRef(0);

  const speak = useCallback(() => {
    playSfx("character.morrow-speak");
    setMood("speaking");
    clearTimeout(moodTimer.current);
    moodTimer.current = setTimeout(() => {
      setMood((m) => (m === "speaking" ? "idle" : m));
    }, SPEAKING_MS);
  }, [playSfx]);

  useEffect(() => {
    if (!eligible) return;
    const t = setTimeout(() => {
      // The child already did something on the map (pointed at a kingdom, the castle,
      // Help): the welcome is over before it began.
      if (hasWelcomeEnded()) return;
      // Once shown, the welcome never returns in this session, even after a remount.
      markWelcomeEnded();
      setState({ kind: "welcome", step: 0 });
      speak();
    }, WELCOME_DELAY_MS);
    return () => {
      clearTimeout(t);
    };
  }, [eligible, speak]);

  useEffect(
    () => () => {
      clearTimeout(moodTimer.current);
    },
    [],
  );

  const say = useCallback(
    (text: string, sound = true) => {
      markWelcomeEnded();
      seq.current++;
      setState({ kind: "line", text, seq: seq.current });
      if (sound) speak();
    },
    [speak],
  );

  const next = useCallback(() => {
    setState((s) =>
      s.kind === "welcome"
        ? {
            kind: "welcome",
            step: Math.min(s.step + 1, WELCOME_LINES.length - 1),
          }
        : s,
    );
    speak();
  }, [speak]);

  const endWelcome = useCallback(() => {
    markWelcomeEnded();
    setState({ kind: "quiet" });
  }, []);

  const interrupt = useCallback(() => {
    markWelcomeEnded();
    setState((s) => (s.kind === "quiet" ? s : { kind: "quiet" }));
  }, []);

  const castle = useCallback(() => {
    say(CASTLE_LINES[nextCastleLine() % CASTLE_LINES.length]);
  }, [say, nextCastleLine]);

  const help = useCallback(
    (zoomShown: boolean) => {
      say(zoomShown ? `${HELP_LINE} ${HELP_ZOOM_LINE}` : HELP_LINE);
    },
    [say],
  );

  const enter = useCallback(() => {
    // The Enter button has already played its sound; Morrow twirls instead of chiming.
    say(ENTER_LINE, false);
    setMood("happy");
  }, [say]);

  const spoken =
    state.kind === "welcome"
      ? WELCOME_LINES[state.step]
      : state.kind === "line"
        ? state.text
        : "";
  return {
    state,
    mood,
    spoken,
    next,
    endWelcome,
    interrupt,
    castle,
    help,
    enter,
  };
}
