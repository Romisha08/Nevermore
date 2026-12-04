import { CRYPT_INK } from "../content/palette";

// Entrance colours (design 5.3.3): every colour comes from the Crypt palette. Three.js wants
// numbers, canvas textures want CSS strings, so both forms are derived here and nowhere else.

type InkName = keyof typeof CRYPT_INK;

const toNumber = (hex: string): number => Number.parseInt(hex.slice(1), 16);

/** Palette colours as numbers, for Three.js materials and lights. */
export const INK_NUM = Object.fromEntries(
  Object.entries(CRYPT_INK).map(([k, v]) => [k, toNumber(v)]),
) as Record<InkName, number>;

/** Palette colours as CSS strings, for procedural canvas textures. */
export const INK_CSS: Readonly<Record<InkName, string>> = CRYPT_INK;

const channels = (hex: string): [number, number, number] => {
  const n = toNumber(hex);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** A blend of two palette colours (t = 0 gives `a`), as a CSS rgba() string. */
export function mixCss(a: InkName, b: InkName, t: number, alpha = 1): string {
  const ca = channels(CRYPT_INK[a]);
  const cb = channels(CRYPT_INK[b]);
  const c = ca.map((v, i) => Math.round(v + ((cb[i] ?? v) - v) * t));
  return `rgba(${String(c[0])}, ${String(c[1])}, ${String(c[2])}, ${String(alpha)})`;
}

/** A blend of two palette colours, as a number for Three.js. */
export function mixNum(a: InkName, b: InkName, t: number): number {
  const ca = channels(CRYPT_INK[a]);
  const cb = channels(CRYPT_INK[b]);
  const c = ca.map((v, i) => Math.round(v + ((cb[i] ?? v) - v) * t));
  return ((c[0] ?? 0) << 16) | ((c[1] ?? 0) << 8) | (c[2] ?? 0);
}
