import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

// Vitest stubs CSS imports, so the stylesheet is read from disk.
const css = readFileSync(
  resolve(process.cwd(), "src/styles/keyframes.css"),
  "utf8",
);

const NEW_KEYFRAMES = [
  "ship-sail",
  "ship-bob",
  "sea-shimmer-a",
  "sea-shimmer-b",
  "steam-rise",
  "gear-turn",
  "sway",
];

/** The body of an `@keyframes name { ... }` block (balanced braces). */
function keyframeBody(name: string): string {
  const start = css.indexOf(`@keyframes ${name} {`);
  if (start < 0) return "";
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(css.indexOf("{", start) + 1, i);
    }
  }
  return "";
}

describe("Atlas keyframes (design §8.2, amendment A2)", () => {
  it.each(NEW_KEYFRAMES)(
    "defines %s using only transform and opacity",
    (name) => {
      const body = keyframeBody(name);
      expect(body.length).toBeGreaterThan(0);
      const properties = [...body.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
      expect(properties.length).toBeGreaterThan(0);
      for (const p of properties) expect(["transform", "opacity"]).toContain(p);
    },
  );

  it("has a utility class for each new keyframe", () => {
    for (const name of NEW_KEYFRAMES)
      expect(css).toContain(`.animate-${name} {`);
  });

  it("keeps the Spec 02 keyframes in place", () => {
    for (const name of [
      "float",
      "flicker",
      "glow-pulse",
      "drift",
      "shimmer",
      "rain-fall",
      "fog-drift",
      "dust-float",
    ]) {
      expect(css).toContain(`@keyframes ${name} {`);
    }
  });

  it("uses the slow-loop durations from the design", () => {
    expect(css).toMatch(
      /\.animate-sea-shimmer-a \{\s*animation: sea-shimmer-a 100s/,
    );
    expect(css).toMatch(
      /\.animate-sea-shimmer-b \{\s*animation: sea-shimmer-b 120s/,
    );
    expect(css).toMatch(/\.animate-gear-turn \{\s*animation: gear-turn 70s/);
  });
});
