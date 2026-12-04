import { frameAt } from "./entranceTimeline";
import { createEntranceStage } from "./stage";
import type { EntranceStage } from "./stage";

// The entrance player (task 4.5a): drives the stage from the pure timeline with one frame
// callback, at a capped frame rate. Loaded only through `import("./player")` by the entrance
// engine, so Three.js stays in its own lazy chunk. Every exit path releases everything.

/** At most 60 frames per second. */
export const FRAME_MIN_MS = 1000 / 60;
/** A window of this many frames whose mean is slower than SLOW_FRAME_MS counts as slow. */
export const SLOW_WINDOW = 30;
export const SLOW_FRAME_MS = 1000 / 30;
/** The first slow window lowers the resolution; the third aborts to the valley. */
export const SLOW_ABORT = 3;
/** Hidden for longer than this ends the entrance (design 5.3.3). */
export const HIDDEN_END_MS = 3000;

export type PlayerEnd = "done" | "context-lost" | "slow" | "hidden" | "error";

export interface PlayerCallbacks {
  /** The first frame is on screen: from now on a skip counts as "seen" (REQ-R13-21). */
  onShown: () => void;
  onCaption: (index: number) => void;
  /** Canvas opacity during the hand-off fade. */
  onOpacity: (opacity: number) => void;
  /** The world reveal may start (t ≥ 6.4 s). */
  onReveal: () => void;
  onEnd: (why: PlayerEnd) => void;
}

export interface Player {
  stop: () => void;
}

let live = 0;
/** Test and verification hook: how many entrance WebGL contexts exist now (REQ-R13-13). */
export function activeEntranceContexts(): number {
  return live;
}

/** Slow-frame bookkeeping, pure so it is tested without a GPU. */
export function slowStep(state: { frames: number[]; slow: number }, frameMs: number): { frames: number[]; slow: number; action: "none" | "downscale" | "abort" } {
  const frames = [...state.frames, frameMs];
  if (frames.length < SLOW_WINDOW) return { frames, slow: state.slow, action: "none" };
  const mean = frames.reduce((a, b) => a + b, 0) / frames.length;
  if (mean <= SLOW_FRAME_MS) return { frames: [], slow: state.slow, action: "none" };
  const slow = state.slow + 1;
  return { frames: [], slow, action: slow >= SLOW_ABORT ? "abort" : slow === 1 ? "downscale" : "none" };
}

export function startPlayer(canvas: HTMLCanvasElement, cb: PlayerCallbacks): Player {
  let stage: EntranceStage | null = null;
  let raf: number | null = null;
  let stopped = false;
  let elapsed = 0;
  let last: number | null = null;
  let lastDrawn = -Infinity;
  let shown = false;
  let caption = -1;
  let revealed = false;
  let hiddenSince: number | null = null;
  let slow = { frames: [] as number[], slow: 0 };
  let scale = 1;

  const size = () => ({ w: Math.max(1, Math.round(canvas.clientWidth * scale)), h: Math.max(1, Math.round(canvas.clientHeight * scale)) });

  const release = () => {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    canvas.removeEventListener("webglcontextlost", onLost);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", onResize);
    if (stage) {
      stage.dispose();
      stage = null;
      live -= 1;
    }
  };
  const end = (why: PlayerEnd) => {
    if (stopped) return;
    stopped = true;
    release();
    cb.onEnd(why);
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    end("context-lost");
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") hiddenSince = performance.now();
    else {
      if (hiddenSince !== null && performance.now() - hiddenSince > HIDDEN_END_MS) {
        end("hidden");
        return;
      }
      hiddenSince = null;
      last = null;
      if (raf === null && !stopped) raf = requestAnimationFrame(tick);
    }
  };
  const onResize = () => {
    const s = size();
    stage?.resize(s.w, s.h);
  };

  function tick(now: number) {
    raf = null;
    if (stopped || !stage) return;
    // Paused while hidden: time does not advance and no frame is drawn.
    if (document.visibilityState === "hidden") return;
    if (now - lastDrawn < FRAME_MIN_MS - 1) {
      raf = requestAnimationFrame(tick);
      return;
    }
    const dt = last === null ? 0 : Math.min(now - last, 100);
    last = now;
    lastDrawn = now;
    elapsed += dt / 1000;
    const frame = frameAt(elapsed);
    stage.render(frame.pose);
    if (!shown) {
      shown = true;
      cb.onShown();
    }
    if (frame.caption !== caption) {
      caption = frame.caption;
      cb.onCaption(caption);
    }
    cb.onOpacity(frame.canvasOpacity);
    if (frame.reveal && !revealed) {
      revealed = true;
      cb.onReveal();
    }
    if (frame.done) {
      end("done");
      return;
    }
    if (dt > 0) {
      const step = slowStep(slow, dt);
      slow = { frames: step.frames, slow: step.slow };
      if (step.action === "abort") {
        end("slow");
        return;
      }
      if (step.action === "downscale") {
        scale = 0.75;
        onResize();
      }
    }
    raf = requestAnimationFrame(tick);
  }

  try {
    const s = size();
    stage = createEntranceStage(canvas, s.w, s.h);
    live += 1;
  } catch {
    stopped = true;
    queueMicrotask(() => {
      cb.onEnd("error");
    });
    return { stop: () => undefined };
  }
  canvas.addEventListener("webglcontextlost", onLost);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", onResize);
  raf = requestAnimationFrame(tick);
  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      release();
    },
  };
}
