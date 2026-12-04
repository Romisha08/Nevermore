import { useEffect } from "react";
import type { RefObject } from "react";

/** Largest layer shift at depth 1, in px at a 1600 px wide stage (REQ-R06-03). */
export const PARALLAX_MAX_PX = 24;

/**
 * Pointer parallax (design §3.7, REQ-R09-07). One pointermove listener on the
 * stage, throttled to one write per frame, writing --px and --py (-1..1) as
 * CSS variables. It never sets React state, so the scene never re-renders.
 * Off when `enabled` is false (lite, Still scene, reduced motion).
 */
export function useStageParallax(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!enabled) {
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
      return;
    }
    let frame: number | null = null;
    let nx = 0;
    let ny = 0;
    const write = () => {
      frame = null;
      el.style.setProperty("--px", nx.toFixed(3));
      el.style.setProperty("--py", ny.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (
        r.width === 0 ||
        r.height === 0 ||
        !Number.isFinite(e.clientX) ||
        !Number.isFinite(e.clientY)
      )
        return;
      nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      frame ??= window.requestAnimationFrame(write);
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [ref, enabled]);
}
