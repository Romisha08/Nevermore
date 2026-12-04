// WebP header reading (Spec 04 task 4.2c, design 5.3.5): width, height and alpha from the
// RIFF header only, with no decoder and no dependency. Pure and import-free, so the budget
// script and the Crypt intake script can load this file directly with Node's type stripping.

export interface WebpInfo {
  /** VP8 is lossy without alpha, VP8L lossless, VP8X extended (alpha, animation and so on). */
  format: "VP8" | "VP8L" | "VP8X";
  width: number;
  height: number;
  /** True when the file declares an alpha channel. */
  alpha: boolean;
}

const ascii = (b: Uint8Array, at: number, n: number): string =>
  String.fromCharCode(...b.subarray(at, at + n));
const u16 = (b: Uint8Array, at: number): number =>
  (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);
const u24 = (b: Uint8Array, at: number): number =>
  u16(b, at) | ((b[at + 2] ?? 0) << 16);

/** Reads a WebP file's header, or returns null when the bytes are not a WebP image this can read. */
export function readWebpHeader(bytes: Uint8Array): WebpInfo | null {
  if (
    bytes.length < 30 ||
    ascii(bytes, 0, 4) !== "RIFF" ||
    ascii(bytes, 8, 4) !== "WEBP"
  )
    return null;
  const chunk = ascii(bytes, 12, 4);
  if (chunk === "VP8X") {
    // Flags at 20 (bit 4 is alpha); canvas width − 1 and height − 1, 24-bit little-endian, at 24 and 27.
    const flags = bytes[20];
    return {
      format: "VP8X",
      width: u24(bytes, 24) + 1,
      height: u24(bytes, 27) + 1,
      alpha: (flags & 0x10) !== 0,
    };
  }
  if (chunk === "VP8L") {
    // Signature 0x2f at 20, then 14 bits of width − 1, 14 bits of height − 1 and the alpha bit.
    if (bytes[20] !== 0x2f) return null;
    const [b1, b2, b3, b4] = [bytes[21], bytes[22], bytes[23], bytes[24]];
    const width = (b1 | ((b2 & 0x3f) << 8)) + 1;
    const height = ((b2 >> 6) | (b3 << 2) | ((b4 & 0x0f) << 10)) + 1;
    return { format: "VP8L", width, height, alpha: (b4 & 0x10) !== 0 };
  }
  if (chunk === "VP8 ") {
    // A key frame: start code 9d 01 2a at 23, then 14-bit width and height at 26 and 28.
    if (bytes[23] !== 0x9d || bytes[24] !== 0x01 || bytes[25] !== 0x2a)
      return null;
    return {
      format: "VP8",
      width: u16(bytes, 26) & 0x3fff,
      height: u16(bytes, 28) & 0x3fff,
      alpha: false,
    };
  }
  return null;
}
