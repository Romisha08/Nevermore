import { describe, expect, it } from "vitest";

import { readWebpHeader } from "./webpHeader";

// Synthetic headers built byte by byte, so no image file or decoder is needed.
function riff(chunk: string, body: number[]): Uint8Array {
  const b = new Uint8Array(32);
  const ascii = new TextEncoder();
  b.set(ascii.encode("RIFF"), 0);
  b.set(ascii.encode("WEBP"), 8);
  b.set(ascii.encode(chunk), 12);
  b.set(body, 20);
  return b;
}
const le24 = (n: number) => [n & 255, (n >> 8) & 255, (n >> 16) & 255];

describe("readWebpHeader (task 4.2c)", () => {
  it("reads an extended (VP8X) header with and without the alpha flag", () => {
    expect(
      readWebpHeader(
        riff("VP8X", [0x10, 0, 0, 0, ...le24(1349), ...le24(1349)]),
      ),
    ).toEqual({ format: "VP8X", width: 1350, height: 1350, alpha: true });
    expect(
      readWebpHeader(
        riff("VP8X", [0x00, 0, 0, 0, ...le24(1599), ...le24(899)]),
      ),
    ).toEqual({ format: "VP8X", width: 1600, height: 900, alpha: false });
  });

  it("reads a lossless (VP8L) header, including its alpha bit", () => {
    const w = 999;
    const h = 499;
    const bits = w | (h << 14) | (1 << 28);
    const body = [
      0x2f,
      bits & 255,
      (bits >> 8) & 255,
      (bits >> 16) & 255,
      (bits >>> 24) & 255,
    ];
    expect(readWebpHeader(riff("VP8L", body))).toEqual({
      format: "VP8L",
      width: 1000,
      height: 500,
      alpha: true,
    });
  });

  it("reads a lossy (VP8) key frame as having no alpha", () => {
    const body = [
      0,
      0,
      0,
      0x9d,
      0x01,
      0x2a,
      1600 & 255,
      1600 >> 8,
      700 & 255,
      700 >> 8,
    ];
    expect(readWebpHeader(riff("VP8 ", body))).toEqual({
      format: "VP8",
      width: 1600,
      height: 700,
      alpha: false,
    });
  });

  it("returns null for anything that is not a readable WebP", () => {
    expect(readWebpHeader(new Uint8Array(10))).toBeNull();
    expect(
      readWebpHeader(
        new TextEncoder().encode(
          "<svg xmlns='http://www.w3.org/2000/svg'></svg>".padEnd(40),
        ),
      ),
    ).toBeNull();
    expect(readWebpHeader(riff("VP8L", [0x00]))).toBeNull();
    expect(readWebpHeader(riff("VP8 ", [0, 0, 0, 1, 2, 3]))).toBeNull();
    expect(readWebpHeader(riff("ANIM", []))).toBeNull();
  });
});
