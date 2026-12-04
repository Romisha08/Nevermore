import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ENTRANCE_CAPTIONS } from "../entrance/entranceTimeline";
import type { Player, PlayerEnd } from "../entrance/player";

/** The entrance must be ready this soon after the route mounts, or the CSS version plays (REQ-R13-08). */
export const READY_MS = 2000;
export const SKIP_LABEL = "Skip";

export interface CinematicEntranceProps {
  /** The first frame is on screen. */
  onShown: () => void;
  /** t ≥ 6.4 s: the world reveal may start. */
  onReveal: () => void;
  /** Played to the end ("done"), or stopped after it was shown (any other reason). */
  onEnd: (why: PlayerEnd) => void;
  /** Not ready in time, or failed before the first frame: play the CSS version instead. */
  onFallback: () => void;
  /** The Skip button. Any press or key also skips (the caller listens). */
  onSkip: () => void;
}

/**
 * The first-entry cinematic's DOM side (design 5.3.3, task 4.5a): an `aria-hidden` canvas that
 * never takes focus or input, a polite live region with one line per beat, and a visible
 * 44 px Skip button. The caption and the button are portalled to the body, outside the
 * transition shell's `aria-hidden` layer, so a screen reader and the keyboard reach them.
 * The Three.js player is a dynamic import, so nothing here pulls `three` into this chunk.
 */
export function CinematicEntrance(props: CinematicEntranceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cb = useRef(props);
  cb.current = props;
  const [caption, setCaption] = useState(-1);

  useEffect(() => {
    let player: Player | null = null;
    let settled = false;
    let shown = false;
    const fallback = () => {
      if (settled) return;
      settled = true;
      cb.current.onFallback();
    };
    const timer = setTimeout(fallback, READY_MS);
    import("../entrance/player")
      .then((m) => {
        const canvas = canvasRef.current;
        if (settled || !canvas) return;
        clearTimeout(timer);
        player = m.startPlayer(canvas, {
          onShown: () => {
            shown = true;
            cb.current.onShown();
          },
          onCaption: setCaption,
          onOpacity: (o) => {
            canvas.style.opacity = String(o);
          },
          onReveal: () => {
            cb.current.onReveal();
          },
          onEnd: (why) => {
            if (!shown) {
              fallback();
              return;
            }
            settled = true;
            cb.current.onEnd(why);
          },
        });
      })
      .catch(() => {
        clearTimeout(timer);
        fallback();
      });
    return () => {
      settled = true;
      clearTimeout(timer);
      player?.stop();
    };
  }, []);

  const line = caption >= 0 ? ENTRANCE_CAPTIONS[caption]?.text ?? "" : "";
  return (
    <div data-crypt-entry="cinematic" className="absolute inset-0 bg-night-deep">
      <canvas ref={canvasRef} aria-hidden="true" tabIndex={-1} data-crypt-canvas="" className="pointer-events-none absolute inset-0 h-full w-full" />
      {createPortal(
        <div data-crypt-entrance-ui="" className="pointer-events-none fixed inset-0 z-top">
          <p role="status" aria-live="polite" data-crypt-caption="" className="absolute bottom-space-7 left-1/2 max-w-[80vw] -translate-x-1/2 text-center font-body text-body text-parchment-light">
            {line}
          </p>
          <button
            type="button"
            data-crypt-skip=""
            onClick={() => {
              cb.current.onSkip();
            }}
            className="pointer-events-auto absolute right-space-4 top-space-4 flex min-h-touch-min min-w-touch-min items-center justify-center rounded-full border-2 border-moon-purple bg-night-elevated px-space-4 font-ui text-body-sm font-semibold text-parchment-light focus-visible:outline focus-visible:outline-4 focus-visible:outline-moon-purple-light"
          >
            {SKIP_LABEL}
          </button>
        </div>,
        document.body,
      )}
    </div>
  );
}
