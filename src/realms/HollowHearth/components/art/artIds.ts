/** The pattern prefixes: the hub's layers and the entrance are on screen together. */
export const HUB = "hh-hub";
export const ENT = "hh-ent";

/** Pattern and gradient ids for one SVG document's art defs (see ArtDefs). */
export function artIds(prefix: string) {
  return {
    shingles: `${prefix}-shingles`,
    stones: `${prefix}-stones`,
    cobbles: `${prefix}-cobbles`,
    bricks: `${prefix}-bricks`,
    planks: `${prefix}-planks`,
    shade: `${prefix}-wall-shade`,
    window: `${prefix}-window-glow`,
  };
}

/** A tiny seeded generator, so hand-placed detail (ivy, cobbles, stars) is the same every render. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const f = (n: number): string => n.toFixed(1);
