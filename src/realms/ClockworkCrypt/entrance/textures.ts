import {
  CanvasTexture,
  LinearSRGBColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import type { Texture } from "three";

import { FACE } from "./faceParams";
import { INK_CSS, mixCss } from "./colours";

// Procedural textures for the entrance (design 5.3.3: no image or HDR files are downloaded).
// At most six 1024² textures; this module makes five, of which three are 1024².

function canvas2d(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  return [c, ctx];
}

/** Grey level for height maps (data, not colour). */
const grey = (v: number, a = 1) => {
  const g = String(Math.round(Math.max(0, Math.min(1, v)) * 255));
  return `rgba(${g}, ${g}, ${g}, ${String(a)})`;
};

/** Turn a height canvas into a tangent-space normal map (wrapping edges). */
function heightToNormal(
  src: CanvasRenderingContext2D,
  size: number,
  strength: number,
) {
  const h = src.getImageData(0, 0, size, size).data;
  const [out, ctx] = canvas2d(size);
  const img = ctx.createImageData(size, size);
  const at = (x: number, y: number) =>
    (h[(((y + size) % size) * size + ((x + size) % size)) * 4] ?? 128) / 255;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = (1 / len) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

function spiral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r0: number,
  turns: number,
  dir: number,
  rot: number,
) {
  ctx.beginPath();
  const steps = 60;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const a = rot + dir * t * turns * Math.PI * 2;
    const r = r0 * (1 - t * 0.85);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (s === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/** Engraved scrollwork (filigree) for the case, bezel and the inner lid plate. */
export function filigreeNormal(): Texture {
  const size = 1024;
  const tile = 256;
  const [lines, lc] = canvas2d(size);
  lc.fillStyle = grey(0.5);
  lc.fillRect(0, 0, size, size);
  lc.lineCap = "round";
  for (let ty = 0; ty < size; ty += tile) {
    for (let tx = 0; tx < size; tx += tile) {
      const cx = tx + tile / 2;
      const cy = ty + tile / 2;
      // Rosette
      lc.strokeStyle = grey(0.85);
      lc.lineWidth = 5;
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        lc.beginPath();
        lc.ellipse(
          cx + Math.cos(a) * 18,
          cy + Math.sin(a) * 18,
          16,
          7,
          a,
          0,
          Math.PI * 2,
        );
        lc.stroke();
      }
      lc.beginPath();
      lc.arc(cx, cy, 8, 0, Math.PI * 2);
      lc.fillStyle = grey(0.9);
      lc.fill();
      // Four acanthus scrolls curling out of the rosette
      lc.lineWidth = 6;
      for (let q = 0; q < 4; q++) {
        const a = (q / 4) * Math.PI * 2 + Math.PI / 4;
        spiral(
          lc,
          cx + Math.cos(a) * 72,
          cy + Math.sin(a) * 72,
          44,
          1.6,
          q % 2 ? 1 : -1,
          a + Math.PI,
        );
        lc.lineWidth = 3;
        spiral(
          lc,
          cx + Math.cos(a + 0.5) * 100,
          cy + Math.sin(a + 0.5) * 100,
          18,
          1.2,
          q % 2 ? -1 : 1,
          a,
        );
        lc.lineWidth = 6;
      }
      // Beaded border
      lc.fillStyle = grey(0.78);
      for (let b = 0; b < 16; b++) {
        lc.beginPath();
        lc.arc(tx + 8 + b * 15, ty + 6, 3.2, 0, Math.PI * 2);
        lc.arc(tx + 6, ty + 8 + b * 15, 3.2, 0, Math.PI * 2);
        lc.fill();
      }
    }
  }
  const [, sc] = canvas2d(size);
  sc.filter = "blur(2px)";
  sc.drawImage(lines, 0, 0);
  const tex = new CanvasTexture(heightToNormal(sc, size, 3.2));
  tex.colorSpace = LinearSRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Machined circular grain and perlage for the movement plate (circle UVs, centred). */
export function machinedNormal(): Texture {
  const size = 1024;
  const [, ctx] = canvas2d(size);
  const img = ctx.createImageData(size, size);
  const mid = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(x - mid, y - mid);
      const a = Math.atan2(y - mid, x - mid);
      // Coarse enough not to moiré at the stage's pixel budget.
      const grain =
        0.5 + 0.18 * Math.sin(r * 0.34) + 0.04 * Math.sin(r * 1.1 + a * 3);
      // Perlage (overlapping circular swirls), the classic movement-plate finish
      const px = ((x % 128) + 128) % 128;
      const py = ((y % 128) + 128) % 128;
      const perl = 0.1 * Math.cos(Math.hypot(px - 64, py - 64) * 0.16);
      const g = Math.max(0, Math.min(255, (grain + perl) * 255));
      const i = (y * size + x) * 4;
      img.data[i] = g;
      img.data[i + 1] = g;
      img.data[i + 2] = g;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new CanvasTexture(heightToNormal(ctx, size, 1.6));
  tex.colorSpace = LinearSRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** The cream-gold dial: guilloché, sunburst, engraved rings and baked ambient occlusion. */
export function dialMap(dialRadius: number): Texture {
  const size = 1024;
  const [c, ctx] = canvas2d(size);
  const mid = size / 2;
  const px = (units: number) => (units / dialRadius) * mid;
  const base = ctx.createRadialGradient(mid, mid * 0.92, 0, mid, mid, mid);
  base.addColorStop(0, mixCss("gold", "ghost", 0.35));
  base.addColorStop(0.55, mixCss("gold", "brass", 0.35));
  base.addColorStop(1, mixCss("brass", "bronze", 0.45));
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Guilloché centre: fine concentric rings
  for (let r = 6; r < px(2.55); r += 3) {
    ctx.strokeStyle =
      r % 6
        ? mixCss("ghost", "gold", 0.2, 0.1)
        : mixCss("bronze", "brass", 0.5, 0.08);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(mid, mid, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Sunburst between the centre and the chapter ring
  for (let k = 0; k < 240; k++) {
    const a = (k / 240) * Math.PI * 2;
    ctx.strokeStyle =
      k % 2
        ? mixCss("ghost", "gold", 0.3, 0.08)
        : mixCss("bronze", "brass", 0.4, 0.07);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mid + Math.cos(a) * px(2.55), mid + Math.sin(a) * px(2.55));
    ctx.lineTo(mid + Math.cos(a) * px(3.25), mid + Math.sin(a) * px(3.25));
    ctx.stroke();
  }
  // Engraved chapter rings
  ctx.strokeStyle = mixCss("bronze", "navy", 0.35, 0.7);
  for (const [r, w] of [
    [2.58, 2.5],
    [2.66, 1.2],
    [3.26, 2.5],
    [3.5, 3],
  ] as const) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(mid, mid, px(r), 0, Math.PI * 2);
    ctx.stroke();
  }
  // Baked ambient occlusion: under the bezel, round the sub-dials and the arbor
  const ao = (x: number, y: number, r0: number, r1: number, a: number) => {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    g.addColorStop(0, mixCss("bronze", "navy", 0.5, a));
    g.addColorStop(1, mixCss("bronze", "navy", 0.5, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r1, 0, Math.PI * 2);
    ctx.fill();
  };
  const rim = ctx.createRadialGradient(mid, mid, px(3.2), mid, mid, mid);
  rim.addColorStop(0, mixCss("bronze", "navy", 0.5, 0));
  rim.addColorStop(1, mixCss("bronze", "navy", 0.5, 0.55));
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, size, size);
  for (const sx of [-1, 1]) {
    ao(
      mid + px(sx * FACE.eyeOffset.x),
      mid - px(FACE.eyeOffset.y),
      px(0.7),
      px(1.0),
      0.35,
    );
  }
  ao(mid, mid, px(0.1), px(0.35), 0.3);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** A soft round glow: dust motes and the portal's amber centre. */
export function glowSprite(): Texture {
  const size = 128;
  const [c, ctx] = canvas2d(size);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, mixCss("amberLight", "ghost", 0.25, 1));
  g.addColorStop(0.25, mixCss("amberLight", "amber", 0.3, 0.75));
  g.addColorStop(0.6, mixCss("amber", "amber", 0, 0.18));
  g.addColorStop(1, mixCss("amber", "amber", 0, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function gearOutline(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  teeth: number,
) {
  ctx.beginPath();
  for (let k = 0; k <= teeth * 4; k++) {
    const a = (k / (teeth * 4)) * Math.PI * 2;
    const rr = k % 4 < 2 ? r : r * 0.9;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2, true);
}

/**
 * The far background, for the inside of a sphere (equirectangular, 1024×512: equal pixels
 * per degree both ways). Teal-navy depth ahead, faint giant gears, night all round, so no
 * edge can show from any camera angle.
 */
export function backdropMap(): Texture {
  const w = 1024;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const deg = w / 360;
  const cx = w / 2;
  const cy = h * 0.47;
  ctx.fillStyle = INK_CSS.night;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 75 * deg);
  g.addColorStop(0, mixCss("teal", "navy", 0.25));
  g.addColorStop(0.45, mixCss("teal", "navy", 0.7));
  g.addColorStop(1, INK_CSS.night);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.filter = "blur(2px)";
  for (const [x, y, r, n, a] of [
    [-38, -18, 17, 36, 0.12],
    [36, -24, 13, 28, 0.1],
    [30, 22, 20, 44, 0.09],
    [-40, 24, 10, 22, 0.08],
  ] as const) {
    ctx.fillStyle = mixCss("teal", "brass", 0.25, a);
    gearOutline(ctx, cx + x * deg, cy + y * deg, r * deg, n);
    ctx.fill("evenodd");
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Bytes a texture uses on the GPU (RGBA8, with mipmaps), for the budget readout. */
export function textureBytes(t: Texture): number {
  const img = t.image as { width?: number; height?: number } | null;
  const w = img?.width ?? 0;
  const h = img?.height ?? 0;
  return Math.round(w * h * 4 * (4 / 3));
}
