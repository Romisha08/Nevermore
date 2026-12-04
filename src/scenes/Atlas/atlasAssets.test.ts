import { readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

import { describe, expect, it } from "vitest";

import { REALM_IDS } from "@core/types/realm";

import {
  CASTLE_ART,
  FRAME_ART,
  KINGDOM_ART,
  SPRITE_ART,
  WORLD_ART,
} from "./atlasAssets";
import { KINGDOMS, LIGHTHOUSE_LAMP, SHIP_TRACKS } from "./atlasLayout";
import type { SpriteKind } from "./atlasLayout";

const ART_DIR = resolve(process.cwd(), "src/assets/scenes/atlas");

// Vite inlines small files as data: URLs, so an import's value does not always
// contain its path. The glob is resolved the same way as the static imports,
// which gives a reliable value-to-path lookup.
const GLOB_PREFIX = "/src/assets/scenes/atlas/";
const byValue = new Map<string, string>(
  Object.entries(
    import.meta.glob<string>("/src/assets/scenes/atlas/**/*.svg", {
      eager: true,
      import: "default",
    }),
  ).map(([path, value]) => [value, path.slice(GLOB_PREFIX.length)]),
);

/** Path of an imported asset relative to the Atlas art folder, e.g. "castle/island.svg". */
function artPath(value: string): string {
  const path = byValue.get(value);
  if (path === undefined)
    throw new Error(`not an Atlas art file: ${value.slice(0, 80)}`);
  return path;
}

function filesOnDisk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) filesOnDisk(p, out);
    else if (name.endsWith(".svg"))
      out.push(relative(ART_DIR, p).split(sep).join("/"));
  }
  return out;
}

const imported = [
  ...Object.values(KINGDOM_ART).flatMap((set) => [
    set.land,
    set.glow,
    set.mist,
    set.lights,
  ]),
  ...Object.values(SPRITE_ART),
  ...Object.values(CASTLE_ART),
  ...Object.values(WORLD_ART),
  ...Object.values(FRAME_ART),
].map(artPath);

describe("Atlas asset map (task B9)", () => {
  it("gives every kingdom all four state layers from its own folder", () => {
    expect(Object.keys(KINGDOM_ART).sort()).toEqual([...REALM_IDS].sort());
    for (const id of REALM_IDS) {
      const set = KINGDOM_ART[id];
      for (const layer of ["land", "glow", "mist", "lights"] as const) {
        expect(artPath(set[layer])).toBe(`kingdoms/${id}/${layer}.svg`);
      }
    }
  });

  it("resolves every sprite the layout places", () => {
    const used: SpriteKind[] = [
      ...KINGDOMS.flatMap((k) => k.sprites.map((s) => s.kind)),
      LIGHTHOUSE_LAMP.kind,
      ...SHIP_TRACKS.map((t) => t.kind),
    ];
    for (const kind of used)
      expect(artPath(SPRITE_ART[kind])).toMatch(new RegExp(`/${kind}\\.svg$`));
  });

  it("keeps each kingdom's sprites inside that kingdom's folder", () => {
    for (const k of KINGDOMS) {
      for (const s of k.sprites) {
        expect(artPath(SPRITE_ART[s.kind])).toBe(
          `kingdoms/${k.id}/sprites/${s.kind}.svg`,
        );
      }
    }
  });

  it("has no sprite file the layout never places", () => {
    const used = new Set<SpriteKind>([
      ...KINGDOMS.flatMap((k) => k.sprites.map((s) => s.kind)),
      LIGHTHOUSE_LAMP.kind,
      ...SHIP_TRACKS.map((t) => t.kind),
    ]);
    expect(
      Object.keys(SPRITE_ART).filter((kind) => !used.has(kind as SpriteKind)),
    ).toEqual([]);
  });

  it("imports every art file on disk exactly once, and nothing that is missing", () => {
    const onDisk = filesOnDisk(ART_DIR).sort();
    // Identical files would share one inlined value and make the lookup ambiguous.
    expect(byValue.size).toBe(onDisk.length);
    expect([...imported].sort()).toEqual(onDisk);
    expect(new Set(imported).size).toBe(imported.length);
  });
});
