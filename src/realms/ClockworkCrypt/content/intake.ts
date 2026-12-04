import type { WebpInfo } from "@core/realm/webpHeader";
import type { CryptLayer } from "./layers";

// Painted-layer intake rules (task 4.2c; design 5.3.5, 5.3.12; REQ-R13-12, R13-22, R13-23).
// Pure, with type-only imports, so Node can load this file directly (type stripping) for the
// intake script and the budget script, and Vitest can test it. Budgets are hard limits (D37).

const KB = 1024;
const MB = KB * KB;

/** REQ-R13-12, as bytes. */
export const CRYPT_ART_LIMITS = {
  decodedRaster: 36 * MB,
  totalTransfer: 2.5 * MB,
  firstFrameTransfer: 450 * KB,
  entranceChunkGzip: 180 * KB,
} as const;

/** The painted layers needed for the first interactive frame (design 5.3.5 "Loads"). The rest load progressively. */
export const FIRST_FRAME_LAYER_IDS: readonly string[] = ["l0-sky", "l1-clockhouse", "l4-ledge"];

/** The exact pixel size a delivered painted layer must have. */
export function expectedPixels(layer: CryptLayer): { width: number; height: number } {
  return { width: Math.round(layer.box.width * layer.pxPerUnit), height: Math.round(layer.box.height * layer.pxPerUnit) };
}

/** Why a delivered file is returned, or an empty list when it passes the header checks. */
export function layerFileProblems(layer: CryptLayer, info: WebpInfo | null): string[] {
  if (layer.kind !== "painted") return [`${layer.id}: stays vector; no painted file is expected`];
  if (!info) return [`${layer.id}: not a WebP file`];
  const want = expectedPixels(layer);
  const problems: string[] = [];
  if (info.width !== want.width || info.height !== want.height)
    problems.push(`${layer.id}: ${String(info.width)}×${String(info.height)} px, needs exactly ${String(want.width)}×${String(want.height)}`);
  if (layer.alpha === "required" && !info.alpha) problems.push(`${layer.id}: needs a transparent (alpha) channel; this file has none`);
  return problems;
}

export interface ArtFile {
  layerId: string;
  kind: "svg" | "webp";
  /** Bytes sent over the network (gzip for SVG, the file itself for WebP). */
  transfer: number;
  /** Decoded raster bytes (0 for SVG). */
  decoded: number;
}

export interface CryptBudget {
  decodedRaster: number;
  totalTransfer: number;
  firstFrameTransfer: number;
  problems: string[];
}

/**
 * The three art totals of REQ-R13-12. `files` is every art file the hub uses: the SVG
 * placeholders and sprites, and whichever painted WebP layers exist. A layer counts toward
 * the first frame when it is an SVG (placeholders and sprites always load first) or one of
 * L0, L1 and L4.
 */
export function cryptBudget(files: readonly ArtFile[]): CryptBudget {
  const decodedRaster = files.reduce((s, f) => s + f.decoded, 0);
  const totalTransfer = files.reduce((s, f) => s + f.transfer, 0);
  const firstFrameTransfer = files.filter((f) => f.kind === "svg" || FIRST_FRAME_LAYER_IDS.includes(f.layerId)).reduce((s, f) => s + f.transfer, 0);
  const L = CRYPT_ART_LIMITS;
  const problems: string[] = [];
  const mb = (n: number) => `${(n / MB).toFixed(2)} MB`;
  const kb = (n: number) => `${(n / KB).toFixed(1)} kB`;
  if (decodedRaster > L.decodedRaster) problems.push(`decoded raster art ${mb(decodedRaster)} is over ${mb(L.decodedRaster)}`);
  if (totalTransfer > L.totalTransfer) problems.push(`total art transfer ${mb(totalTransfer)} is over ${mb(L.totalTransfer)}`);
  if (firstFrameTransfer > L.firstFrameTransfer) problems.push(`first-frame art ${kb(firstFrameTransfer)} is over ${kb(L.firstFrameTransfer)}`);
  return { decodedRaster, totalTransfer, firstFrameTransfer, problems };
}

export interface AlphaReport {
  /** Share of pixels that are fully transparent (alpha ≤ 8). */
  transparent: number;
  /** Share of pixels that are fully opaque (alpha ≥ 247). */
  opaque: number;
  /** Share of each border row or column that is opaque: a high value is a rectangular edge. */
  edges: { top: number; right: number; bottom: number; left: number };
  /** Share of the soft-edged pixels (alpha 9–246) that are near white or near black: a halo. */
  fringe: number;
}

/** Pixel thresholds for the D39 checks. Advisory figures for the gate; the visual check decides. */
export const ALPHA_RULES = {
  /** A layer that sits over others must be at least this transparent, or its alpha is not genuine. */
  minTransparent: 0.05,
  /** A border that is this opaque shows the layer's box as a hard rectangle. */
  maxOpaqueEdge: 0.6,
  /** More soft-edge pixels than this near white or black reads as a light or dark halo. */
  maxFringe: 0.25,
} as const;

/**
 * Measures alpha quality from decoded RGBA pixels (row-major, 4 bytes per pixel), as read in a
 * browser canvas. Pure, so it runs in tests and is passed to the intake page as source.
 */
export function alphaReport(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number): AlphaReport {
  let transparent = 0;
  let opaque = 0;
  let soft = 0;
  let fringe = 0;
  const edge = { top: 0, right: 0, bottom: 0, left: 0 };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const a = rgba[i + 3] ?? 0;
      if (a <= 8) transparent++;
      else if (a >= 247) opaque++;
      else {
        soft++;
        const light = Math.max(rgba[i] ?? 0, rgba[i + 1] ?? 0, rgba[i + 2] ?? 0);
        const dark = Math.min(rgba[i] ?? 0, rgba[i + 1] ?? 0, rgba[i + 2] ?? 0);
        if (dark >= 235 || light <= 18) fringe++;
      }
      if (a >= 247) {
        if (y === 0) edge.top++;
        if (y === height - 1) edge.bottom++;
        if (x === 0) edge.left++;
        if (x === width - 1) edge.right++;
      }
    }
  }
  const n = Math.max(1, width * height);
  return {
    transparent: transparent / n,
    opaque: opaque / n,
    edges: { top: edge.top / Math.max(1, width), right: edge.right / Math.max(1, height), bottom: edge.bottom / Math.max(1, width), left: edge.left / Math.max(1, height) },
    fringe: soft ? fringe / soft : 0,
  };
}

/**
 * Turns an alpha report into findings for the gate. Edges the layer is meant to fill are
 * skipped: L0 is opaque, and a layer whose box reaches the artboard's bottom or side may be
 * cut off there by design.
 */
export function alphaFindings(layer: CryptLayer, report: AlphaReport, artboard = { width: 1600, height: 900 }): string[] {
  if (layer.alpha !== "required") return [];
  const out: string[] = [];
  const R = ALPHA_RULES;
  if (report.transparent < R.minTransparent) out.push(`${layer.id}: almost no transparent pixels (${(report.transparent * 100).toFixed(1)}%): the alpha is not genuine`);
  const b = layer.box;
  const open = { top: b.y > 0, left: b.x > 0, right: b.x + b.width < artboard.width, bottom: b.y + b.height < artboard.height };
  for (const side of ["top", "right", "bottom", "left"] as const)
    if (open[side] && report.edges[side] > R.maxOpaqueEdge) out.push(`${layer.id}: the ${side} edge is ${(report.edges[side] * 100).toFixed(0)}% opaque: a rectangular edge will show`);
  if (report.fringe > R.maxFringe) out.push(`${layer.id}: ${(report.fringe * 100).toFixed(0)}% of the soft edge is near white or black: a halo`);
  return out;
}
