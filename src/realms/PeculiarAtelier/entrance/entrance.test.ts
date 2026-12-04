import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { soundCatalog } from "@core/audio/soundCatalog";

import { ATELIER_INK, ENTRANCE_COLOURS } from "../content/palette";
import {
  animatedElements,
  ATELIER_ENTRY_MAX_MS,
  BEATS,
  BRUSHES,
  brushesFor,
  brushGeometry,
  brushKeyframes,
  captionAt,
  CUE_SECONDS,
  decideAtelierEntry,
  DOORWAY_OPENS_AT,
  DRIPS,
  dripGeometry,
  ENTRANCE_CAPTIONS,
  entryLengthMs,
  FULL_S,
  inCentralArea,
  MAX_BRUSH_LENGTH,
  MAX_OPACITY,
  MAX_SPEED,
  maxOverlappingCues,
  MIN_TURN_S,
  MIN_VANISH_S,
  paintFor,
  SOUND_CUES,
  SPLAT_GROW_S,
  SPLATS,
  splatGeometry,
  STROKES,
  strokeGeometry,
  VEIL_KEYFRAMES,
} from "./index";
import type { BrushKey } from "./index";

// Spec 04 PA1 "The Living Brushes" (design §5.5.1): the pure limits, without a browser.

const PUBLIC = resolve(process.cwd(), "public");
const REALM_DIR = resolve(process.cwd(), "src/realms/PeculiarAtelier");

function wavSeconds(publicPath: string) {
  const buf = readFileSync(join(PUBLIC, publicPath));
  return buf.readUInt32LE(40) / 2 / buf.readUInt32LE(24);
}

function wavSamples(publicPath: string) {
  const buf = readFileSync(join(PUBLIC, publicPath));
  const count = buf.readUInt32LE(40) / 2;
  const out = new Float64Array(count);
  for (let i = 0; i < count; i++) out[i] = buf.readInt16LE(44 + i * 2) / 32767;
  return { samples: out, rate: buf.readUInt32LE(24) };
}

const peak = (s: Float64Array) =>
  s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

describe("entry decision and timing", () => {
  it("plays the full cinematic on every entry, and only a fade under Still scene", () => {
    expect(decideAtelierEntry({ still: false })).toBe("full");
    expect(decideAtelierEntry({ still: true })).toBe("still");
  });

  it("lasts 6.5 s, and 0.4 s in Still, with a 7.5 s shell cap", () => {
    expect(FULL_S).toBeCloseTo(6.5);
    expect(entryLengthMs("full")).toBe(6500);
    expect(entryLengthMs("still")).toBe(400);
    expect(ATELIER_ENTRY_MAX_MS).toBe(7500);
  });

  it("has the five approved screen-reader lines, in order, one per beat", () => {
    expect(ENTRANCE_CAPTIONS.map((c) => c.text)).toEqual([
      "Something is moving in the dark…",
      "Paintbrushes! They are scurrying about.",
      "They are painting something…",
      "A magic painted door!",
      "Welcome to the Peculiar Atelier.",
    ]);
    expect(ENTRANCE_CAPTIONS.map((c) => c.at)).toEqual([0, 0.8, 2.6, 4.3, 5.2]);
    expect(captionAt(0)).toBe(0);
    expect(captionAt(4.4)).toBe(3);
    expect(captionAt(6.4)).toBe(4);
  });
});

describe("the kingdom stays hidden until the doorway opens", () => {
  it("keeps the black veil fully opaque until 5.2 s", () => {
    expect(DOORWAY_OPENS_AT).toBe(5.2);
    VEIL_KEYFRAMES.times.forEach((t, i) => {
      if (t <= DOORWAY_OPENS_AT) expect(VEIL_KEYFRAMES.opacity[i]).toBe(1);
    });
    expect(VEIL_KEYFRAMES.opacity[VEIL_KEYFRAMES.opacity.length - 1]).toBe(0);
  });

  it("finishes painting the doorway before it opens", () => {
    for (const s of STROKES)
      expect(s.at + s.grow).toBeLessThanOrEqual(BEATS.glow[0] + 0.01);
    expect(BEATS.open[0]).toBeGreaterThanOrEqual(
      BEATS.glow[0] + BEATS.glow[1] - 0.001,
    );
  });
});

describe("the brushes", () => {
  // Points along each segment between keys, while the brush can be seen.
  function visibleSamples(keys: readonly BrushKey[]) {
    const out: { x: number; y: number; t: number }[] = [];
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1];
      const b = keys[i];
      if (a.o === 0 && b.o === 0) continue;
      for (let s = 0; s <= 20; s++) {
        const u = s / 20;
        out.push({
          x: a.x + (b.x - a.x) * u,
          y: a.y + (b.y - a.y) * u,
          t: a.t + (b.t - a.t) * u,
        });
      }
    }
    return out;
  }

  it("has five brushes in full detail and three in lite, in three shapes", () => {
    expect(brushesFor(false)).toHaveLength(5);
    expect(brushesFor(true)).toHaveLength(3);
    expect(new Set(BRUSHES.map((b) => b.shape))).toEqual(
      new Set(["round", "flat", "fan"]),
    );
  });

  it.each(BRUSHES.map((b) => [b.id, b] as const))(
    "brush %s is at most 30% of the screen height and only partly seen",
    (_id, b) => {
      expect(b.length).toBeLessThanOrEqual(MAX_BRUSH_LENGTH);
      for (const key of b.keys) expect(key.o).toBeLessThanOrEqual(MAX_OPACITY);
    },
  );

  it.each(BRUSHES.map((b) => [b.id, b] as const))(
    "brush %s never enters the central safe area while it can be seen",
    (_id, b) => {
      for (const p of visibleSamples(b.keys))
        expect(inCentralArea(p.x, p.y), `${b.id} at t=${p.t.toFixed(2)}`).toBe(
          false,
        );
    },
  );

  it.each(BRUSHES.map((b) => [b.id, b] as const))(
    "brush %s never approaches the camera (its scale never changes)",
    (_id, b) => {
      const kf = brushKeyframes(b);
      expect(kf).not.toHaveProperty("scale");
      for (const key of b.keys)
        expect(Object.keys(key).sort()).toEqual(["o", "r", "t", "x", "y"]);
    },
  );

  it.each(BRUSHES.map((b) => [b.id, b] as const))(
    "brush %s scurries at most 500 units/s while seen, turns slowly and fades out softly",
    (_id, b) => {
      for (let i = 1; i < b.keys.length; i++) {
        const a = b.keys[i - 1];
        const c = b.keys[i];
        const dt = c.t - a.t;
        expect(dt).toBeGreaterThan(0);
        if (a.o > 0 || c.o > 0) {
          expect(Math.hypot(c.x - a.x, c.y - a.y) / dt).toBeLessThanOrEqual(
            MAX_SPEED,
          );
          if (Math.abs(c.r - a.r) >= 90)
            expect(dt).toBeGreaterThanOrEqual(MIN_TURN_S);
        }
        if (a.o > 0 && c.o === 0)
          expect(dt).toBeGreaterThanOrEqual(MIN_VANISH_S);
      }
    },
  );

  it("every brush is gone before the doorway opens", () => {
    for (const b of BRUSHES) {
      const last = b.keys[b.keys.length - 1];
      expect(last.o).toBe(0);
      expect(last.t).toBeLessThanOrEqual(DOORWAY_OPENS_AT);
    }
  });

  it("keyframes run over the whole cinematic, from 0 to 1", () => {
    for (const b of BRUSHES) {
      const kf = brushKeyframes(b);
      expect(kf.times[0]).toBe(0);
      expect(kf.times[kf.times.length - 1]).toBeCloseTo(1);
      expect(kf.x).toHaveLength(kf.times.length);
    }
  });

  it("draws a handle, a ferrule and 5 to 7 long bristle strands: no arcs, faces or limbs", () => {
    for (const b of BRUSHES) {
      const g = brushGeometry(b.shape, b.length, b.seed);
      const strands =
        (g.strandsA.match(/M/g)?.length ?? 0) +
        (g.strandsB.match(/M/g)?.length ?? 0);
      expect(strands).toBeGreaterThanOrEqual(5);
      expect(strands).toBeLessThanOrEqual(7);
      expect(Object.keys(g).sort()).toEqual([
        "ferrule",
        "handle",
        "handleWidth",
        "pivotY",
        "rim",
        "strandsA",
        "strandsB",
        "tipsA",
        "tipsB",
        "tuft",
      ]);
      for (const d of [
        g.handle,
        g.rim,
        g.ferrule,
        g.strandsA,
        g.strandsB,
        g.tipsA,
        g.tipsB,
        g.tuft,
      ])
        expect(d).not.toMatch(/[Aa]/);
      // Bristles are 45% of the length.
      expect(b.length / 2 - g.pivotY).toBeCloseTo(b.length * 0.45, 0);
    }
  });
});

describe("the paint", () => {
  it("is brushwork paths only: no arcs or circles", () => {
    for (const s of STROKES) expect(strokeGeometry(s).d).not.toMatch(/[Aa]/);
    for (const s of SPLATS) expect(splatGeometry(s).d).not.toMatch(/[Aa]/);
    for (const d of DRIPS) {
      const g = dripGeometry(d);
      expect(g.run + g.bead).not.toMatch(/[Aa]/);
    }
  });

  it("builds the doorway from 8 to 10 strokes in the approved colours", () => {
    expect(STROKES.length).toBeGreaterThanOrEqual(8);
    expect(STROKES.length).toBeLessThanOrEqual(10);
    const panel = STROKES.filter((s) => s.panel).map((s) => s.ink);
    expect(new Set(panel)).toEqual(new Set(["rose", "violet"]));
    expect(
      STROKES.filter((s) => s.id.startsWith("frame")).every(
        (s) => s.ink === "copper",
      ),
    ).toBe(true);
    expect(
      STROKES.filter((s) => s.id.startsWith("edge")).every(
        (s) => s.ink === "cream",
      ),
    ).toBe(true);
  });

  it("grows each splash over 150 to 300 ms, never in one frame", () => {
    expect(SPLAT_GROW_S).toBeGreaterThanOrEqual(0.15);
    expect(SPLAT_GROW_S).toBeLessThanOrEqual(0.3);
  });

  it("runs drips slowly, over 1.5 to 3 s", () => {
    for (const d of DRIPS) {
      expect(d.run).toBeGreaterThanOrEqual(1.5);
      expect(d.run).toBeLessThanOrEqual(3);
    }
  });

  it("stays within 40 animated elements in full detail and 20 in lite", () => {
    expect(animatedElements(false)).toBeLessThanOrEqual(40);
    expect(animatedElements(true)).toBeLessThanOrEqual(20);
    expect(paintFor(true).splats).toHaveLength(SPLATS.length);
  });
});

describe("the sound cues", () => {
  it("uses the five approved cues", () => {
    expect(new Set(SOUND_CUES.map((c) => c.event))).toEqual(
      new Set([
        "realm.atelier.bristle",
        "realm.atelier.splash",
        "realm.atelier.drip",
        "realm.atelier.chuckle",
        "realm.reveal",
      ]),
    );
  });

  it.each(Object.entries(CUE_SECONDS))(
    "%s lasts what the timeline assumes, and at most 2 s",
    (event, seconds) => {
      const length = wavSeconds(
        soundCatalog[event as keyof typeof soundCatalog],
      );
      expect(length).toBeCloseTo(seconds, 2);
      expect(length).toBeLessThanOrEqual(2);
    },
  );

  it("every cue finishes by 6.5 s, so the natural end never cuts a sound short", () => {
    for (const cue of SOUND_CUES) {
      const length = wavSeconds(soundCatalog[cue.event]);
      expect(cue.at + length, cue.event).toBeLessThanOrEqual(FULL_S + 0.001);
    }
  });

  it("never sounds more than two cues at once, and repeats one event at most once per 150 ms", () => {
    expect(maxOverlappingCues()).toBeLessThanOrEqual(2);
    const byEvent = new Map<string, number[]>();
    for (const c of SOUND_CUES)
      byEvent.set(c.event, [...(byEvent.get(c.event) ?? []), c.at]);
    for (const times of byEvent.values())
      for (let i = 1; i < times.length; i++)
        expect((times[i] ?? 0) - (times[i - 1] ?? 0)).toBeGreaterThanOrEqual(
          0.15,
        );
  });

  it("starts softly: the first cue fades in over at least 300 ms", () => {
    const first = [...SOUND_CUES].sort((a, b) => a.at - b.at)[0];
    expect(first.event).toBe("realm.atelier.bristle");
    const { samples, rate } = wavSamples(soundCatalog["realm.atelier.bristle"]);
    const whole = peak(samples);
    const early = peak(samples.subarray(0, Math.round(0.1 * rate)));
    const quarter = peak(samples.subarray(0, Math.round(0.2 * rate)));
    expect(early).toBeLessThan(whole * 0.35);
    expect(quarter).toBeLessThan(whole * 0.95);
  });

  it("gives every cue its visual counterpart", () => {
    const at = (event: string) =>
      SOUND_CUES.filter((c) => c.event === event).map((c) => c.at);
    // A splash as each splatter lands.
    expect(at("realm.atelier.splash")).toEqual(SPLATS.map((s) => s.at));
    // A drip as a bead forms, also in lite.
    for (const t of at("realm.atelier.drip"))
      expect(paintFor(true).drips.some((d) => d.at === t)).toBe(true);
    // The chuckle with the last brush's shiver beside the doorway.
    const last = BRUSHES.find((b) => b.id === "e");
    expect(last?.keys.some((k) => k.t === at("realm.atelier.chuckle")[0])).toBe(
      true,
    );
    // Bristle scratches while brushes are on screen.
    for (const t of at("realm.atelier.bristle")) {
      expect(
        BRUSHES.some((b) =>
          b.keys.some(
            (k, i) => k.o > 0 && (b.keys[i + 1]?.t ?? 0) >= t && k.t <= t + 0.6,
          ),
        ),
      ).toBe(true);
    }
    // The reveal swell begins as the doorway glow brightens.
    const reveal = at("realm.reveal")[0] ?? 0;
    expect(reveal).toBeGreaterThanOrEqual(BEATS.glow[0]);
    expect(reveal).toBeLessThan(BEATS.open[0]);
  });
});

describe("colours", () => {
  it("uses only the five approved Atelier colours and black", () => {
    expect([...ENTRANCE_COLOURS].sort()).toEqual(
      ["#000000", "#4B3F6B", "#C98A9B", "#E08A5A", "#F3E9D0", "#F4A832"].sort(),
    );
    expect(Object.keys(ATELIER_INK).sort()).toEqual([
      "amber",
      "copper",
      "cream",
      "rose",
      "violet",
      "void",
    ]);
  });

  it("keeps every colour literal out of the entrance code (only content/palette.ts holds colours)", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (
          /\.(ts|tsx|css)$/.test(name) &&
          !/\.test\.(ts|tsx)$/.test(name)
        )
          files.push(path);
      }
    };
    walk(join(REALM_DIR, "entrance"));
    walk(join(REALM_DIR, "components"));
    files.push(join(REALM_DIR, "atelier.css"), join(REALM_DIR, "scene.tsx"));
    for (const file of files)
      expect(readFileSync(file, "utf8"), file).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|0x[0-9a-fA-F]{6}\b/,
      );
  });
});
