import { useEffect, useState } from "react";

import { cryptSession, useCryptSession } from "../cryptSession";
import { CROSSING_END_S } from "./Songbirds";

/** The world reveal lasts about 3 s (design 5.3.6). */
export const REVEAL_MS = 3000;

export interface RevealState {
  /** The layers, lamps and numerals rise and fade in. */
  on: boolean;
  /** The songbirds are crossing. */
  birds: boolean;
}

/**
 * The first-entry world reveal and the songbird crossing (task 4.5f), started by the entry when
 * a cinematic was shown. Never blocks input. Under Still scene nothing crosses.
 */
export function useReveal(still: boolean): RevealState {
  const { reveal } = useCryptSession();
  const [phase, setPhase] = useState<{ on: boolean; birds: boolean }>({ on: false, birds: false });
  useEffect(() => {
    if (!reveal) return;
    setPhase({ on: true, birds: reveal.birds });
    const off = setTimeout(() => {
      setPhase((p) => ({ ...p, on: false }));
    }, REVEAL_MS);
    const landed = setTimeout(
      () => {
        setPhase({ on: false, birds: false });
        cryptSession.endReveal();
      },
      Math.max(REVEAL_MS, CROSSING_END_S * 1000 + 200),
    );
    return () => {
      clearTimeout(off);
      clearTimeout(landed);
    };
  }, [reveal]);
  return { on: phase.on && !still, birds: phase.birds && !still };
}
