import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useProgressStore } from "@core/progress/progressStore";
import type { RealmToolbarExtraProps } from "@core/realm/types";
import { TOOLBAR_BUTTON } from "@ui/RealmToolbar";

import { decideCryptEntry } from "../entrance/entranceDecision";
import type { EntryMode } from "../entrance/entranceDecision";
import { CinematicEntrance } from "./CinematicEntrance";
import { CRYPT_ENTRY_MAX_MS } from "./CryptEntrance";
import { ThroughTheClockwork } from "./ThroughTheClockwork";

export const REPLAY_LABEL = "Watch the entrance again";

function ReplayOverlay({ mode: start, onDone }: { mode: EntryMode; onDone: () => void }) {
  const [mode, setMode] = useState(start);
  const done = useRef(false);
  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onDone();
  }, [onDone]);
  // Skippable at once, like the first entry: any press or key ends it.
  useEffect(() => {
    const timer = setTimeout(finish, CRYPT_ENTRY_MAX_MS);
    window.addEventListener("keydown", finish, true);
    window.addEventListener("pointerdown", finish, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", finish, true);
      window.removeEventListener("pointerdown", finish, true);
    };
  }, [finish]);
  return (
    <div data-crypt-replay={mode} aria-hidden="true" className="pointer-events-none fixed inset-0 z-modal">
      {mode === "cinematic" ? (
        <CinematicEntrance
          onShown={() => undefined}
          onReveal={() => undefined}
          onEnd={finish}
          onFallback={() => {
            setMode("css");
          }}
          onSkip={finish}
        />
      ) : (
        <ThroughTheClockwork still={mode === "fade"} onDone={finish} />
      )}
    </div>
  );
}

/**
 * "Watch the entrance again" (REQ-R13-25, design 5.3.10): a third 44 px icon button in the
 * realm toolbar. Shown only once the Crypt's entrance has been seen, and hidden while the shell
 * is blocked (entering, an activity, the finale or leaving). It replays only on request, through
 * the same entry decision and the same disposal path, and never changes `entranceSeen`, the
 * world or the songbird crossing.
 */
export function ReplayEntrance({ blocked, still, detail }: RealmToolbarExtraProps) {
  const seen = useProgressStore((s) => s.entranceSeen["clockwork-crypt"]);
  const [playing, setPlaying] = useState<EntryMode | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const end = useCallback(() => {
    setPlaying(null);
    button.current?.focus();
  }, []);
  if (!seen || (blocked && playing === null)) return null;
  return (
    <>
      <button
        ref={button}
        type="button"
        data-crypt-replay-entrance=""
        aria-label={REPLAY_LABEL}
        title={REPLAY_LABEL}
        onClick={() => {
          if (playing !== null) return;
          setPlaying(decideCryptEntry({ seen: true, replay: true, still, lite: detail === "lite" }).mode);
        }}
        className={TOOLBAR_BUTTON}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4">
          <circle cx="8" cy="9" r="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 6.5V9l1.8 1.2M6.5 2.5h3M8 2.5V4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      {playing !== null ? createPortal(<ReplayOverlay mode={playing} onDone={end} />, document.body) : null}
    </>
  );
}
