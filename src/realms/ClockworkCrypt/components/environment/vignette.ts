import { CRYPT_INK as I } from "../../content/palette";

// L7 as CSS (task 4.2 budget fix). The same two gradients as l7-vignette.svg, which stays the
// manifest placeholder and the composite's source. The SVG's radialGradients use the box as
// their units, so "ellipse 78% 78% at 50% 45%" is exactly cx 0.5, cy 0.45, r 0.78, and
// "ellipse 55% 55% at 50% 100%" is cx 0.5, cy 1, r 0.55. Each gradient keeps one colour and
// changes only its opacity, so CSS and SVG blend it to the same pixels.

/** The SVG's numbers, checked against the file by the environment test. */
export const VIGNETTE = {
  shade: { cx: 0.5, cy: 0.45, r: 0.78, from: 0.5, opacity: 0.78 },
  glow: { cx: 0.5, cy: 1, r: 0.55, opacity: 0.26 },
} as const;

/** A palette colour with an alpha channel, as #RRGGBBAA. */
export function withAlpha(hex: string, a: number): string {
  return `${hex}${Math.round(a * 255)
    .toString(16)
    .padStart(2, "0")}`;
}

const pct = (n: number) => `${String(Math.round(n * 100))}%`;

/** The CSS `background` for L7. The first gradient is on top, as the SVG draws the glow first. */
export const VIGNETTE_BACKGROUND = [
  `radial-gradient(ellipse ${pct(VIGNETTE.shade.r)} ${pct(VIGNETTE.shade.r)} at ${pct(VIGNETTE.shade.cx)} ${pct(VIGNETTE.shade.cy)}, ${withAlpha(I.night, 0)} ${pct(VIGNETTE.shade.from)}, ${withAlpha(I.night, VIGNETTE.shade.opacity)} 100%)`,
  `radial-gradient(ellipse ${pct(VIGNETTE.glow.r)} ${pct(VIGNETTE.glow.r)} at ${pct(VIGNETTE.glow.cx)} ${pct(VIGNETTE.glow.cy)}, ${withAlpha(I.amber, VIGNETTE.glow.opacity)} 0%, ${withAlpha(I.amber, 0)} 100%)`,
].join(", ");
