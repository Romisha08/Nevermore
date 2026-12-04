import type { CSSProperties, MouseEvent } from "react";

export type SelectSource = "pointer" | "keyboard";

/** How a kingdom was activated. A mouse click or Enter/Space enters at once; a touch tap peeks first. */
export type ActivateSource = "mouse" | "keyboard" | "touch";

/** Touch and pen have no hover to peek with, so they peek on the first tap. An unknown pointer counts as a mouse. */
export function isTouch(pointerType: string | undefined): boolean {
  return pointerType === "touch" || pointerType === "pen";
}

/** Where a world-space circle sits on screen, from the camera's CSS variables (no React render per frame). */
export function circleStyle(x: number, y: number, r: number): CSSProperties {
  // Hit area: max(44 px, diameter × scale), design §5.7.
  const size = `max(44px, calc(${2 * r}px * var(--cam-s, 0)))`;
  return {
    left: `calc(var(--cam-x, 0px) + ${x}px * var(--cam-s, 0))`,
    top: `calc(var(--cam-y, 0px) + ${y}px * var(--cam-s, 0))`,
    width: size,
    height: size,
    transform: "translate(-50%, -50%)",
  };
}

/** A click with no pointer position came from the keyboard or an assistive technology. */
export function sourceOf(e: MouseEvent): SelectSource {
  return e.detail === 0 ? "keyboard" : "pointer";
}

/** Two-tone focus ring (design §5.7): moon-purple-light over night-deep, visible on water and pale art. */
export const FOCUS_RING =
  "pointer-events-none absolute -inset-1 hidden rounded-full shadow-[0_0_0_2px_#0D0A1A,0_0_0_5px_#C4A8FF] group-focus-visible:block";

/** Press feedback: a 120 ms shrink, or an opacity dip under reduced motion. */
export const PRESS =
  "transition-transform duration-[120ms] ease-out group-active:scale-[0.96] motion-reduce:group-active:scale-100 motion-reduce:group-active:opacity-80";
