import type { CryptLayer, CryptOverlay } from "./layers";

// The Crypt's decoded-image figure (Spec 03 scene limit, 40 MB, a hard limit). Counted the way the
// browser spends memory: every image element the hub actually renders, at its rendered size, at
// 1920×1080 and a device pixel ratio of 1, 4 bytes per pixel. SVG files that are not rendered
// (for example the L7 placeholder, drawn as CSS gradients) count nothing; a delivered WebP counts
// at its own pixel size, because that is what the browser decodes. Import-free (types only), so
// scripts/check-realm-budget.mjs loads it directly.

export const BUDGET_VIEWPORT = { width: 1920, height: 1080, dpr: 1 } as const;
export const DECODED_LIMIT_BYTES = 40 * 1024 * 1024;

/** Sprite images the hub renders that are not overlays in the manifest (sizes in artboard units). */
export const EXTRA_SPRITE_IMAGES = [
  // The hub machine's six socket gears (components/environment/Ledge.tsx, geometry.ts).
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `socket-gear-${String(i + 1)}`,
    width: 24,
    height: 24,
  })),
  // The small gear that nudges beside the wind-up key (Curiosities.tsx).
  { id: "key-gear", width: 46, height: 46 },
] as const;

/** Manifest overlays the hub no longer draws as images (the Golden Scale is inline SVG). */
export const NOT_RENDERED_OVERLAYS: ReadonlySet<string> = new Set(["scale"]);

export interface RenderedImage {
  id: string;
  /** Decoded pixels across and down. */
  width: number;
  height: number;
  bytes: number;
}

/** Artboard units to device pixels at a viewport (cover fit, as the stage draws it). */
export function unitScale(viewport: {
  width: number;
  height: number;
  dpr: number;
}): number {
  return Math.max(viewport.width / 1600, viewport.height / 900) * viewport.dpr;
}

/**
 * Every image the hub renders at `viewport`. Layers drawn with CSS (`l7-vignette`) are skipped.
 * `painted` names the layers whose WebP is delivered: those count at their manifest pixel size.
 */
export function renderedImages(
  layers: readonly CryptLayer[],
  overlays: readonly CryptOverlay[],
  painted: ReadonlySet<string>,
  viewport: { width: number; height: number; dpr: number } = BUDGET_VIEWPORT,
): RenderedImage[] {
  const s = unitScale(viewport);
  const at = (id: string, w: number, h: number): RenderedImage => {
    const width = Math.round(w * s);
    const height = Math.round(h * s);
    return { id, width, height, bytes: width * height * 4 };
  };
  const out: RenderedImage[] = [];
  for (const l of layers) {
    if (l.id === "l7-vignette") continue;
    if (painted.has(l.id)) {
      const width = Math.round(l.box.width * l.pxPerUnit);
      const height = Math.round(l.box.height * l.pxPerUnit);
      out.push({ id: l.id, width, height, bytes: width * height * 4 });
    } else out.push(at(l.id, l.box.width, l.box.height));
  }
  for (const o of overlays)
    if (!NOT_RENDERED_OVERLAYS.has(o.id)) out.push(at(o.id, o.width, o.height));
  for (const e of EXTRA_SPRITE_IMAGES) out.push(at(e.id, e.width, e.height));
  return out;
}

export function renderedBytes(images: readonly RenderedImage[]): number {
  return images.reduce((s, i) => s + i.bytes, 0);
}
