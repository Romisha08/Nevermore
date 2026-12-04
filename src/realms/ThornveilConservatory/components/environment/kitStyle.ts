import type { CSSProperties } from "react";

// Non-component helpers for the garden's drawing kit (kept apart from kit.tsx so that file only
// exports components).

/** A CSS loop on an SVG part, turning about `origin` (in its own box). Empty when still. */
export function loop(
  animate: boolean,
  className: string,
  origin = "50% 100%",
  delay = 0,
): { className?: string; style?: CSSProperties } {
  if (!animate) return {};
  const style: CSSProperties = {
    transformBox: "fill-box",
    transformOrigin: origin,
    animationDelay: `${String(-delay)}s`,
  };
  return { className, style };
}

/** A pointed leaf along +x, `size` units long. */
export function leafPath(size: number): string {
  const s = size;
  return `M0 0 C${String(s * 0.25)} ${String(-s * 0.36)} ${String(s * 0.72)} ${String(-s * 0.36)} ${String(s)} 0 C${String(s * 0.72)} ${String(s * 0.36)} ${String(s * 0.25)} ${String(s * 0.36)} 0 0 Z`;
}
