import { describe, expect, it } from "vitest";

import { STORM_SOUNDSCAPE_FULL, STORM_SOUNDSCAPE_START } from "./opening.audio";
import { OPENING_BEATS, SKIP_AVAILABLE_AT_MS } from "./openingSequence";

describe("opening beats", () => {
  it("lists the five beats at the design timings", () => {
    expect(OPENING_BEATS).toEqual([
      { phase: "storm", at: 0 },
      { phase: "approach", at: 2500 },
      { phase: "doors", at: 6500 },
      { phase: "title", at: 8500 },
      { phase: "ready", at: 10500 },
    ]);
  });

  it("keeps the beats in strictly increasing order", () => {
    for (let i = 1; i < OPENING_BEATS.length; i++) {
      expect(OPENING_BEATS[i].at).toBeGreaterThan(OPENING_BEATS[i - 1].at);
    }
  });

  it("reaches ready within 12 seconds", () => {
    const ready = OPENING_BEATS.find((beat) => beat.phase === "ready");
    expect(ready?.at).toBeLessThanOrEqual(12_000);
  });

  it("offers Skip at 2 seconds, before the sequence ends", () => {
    expect(SKIP_AVAILABLE_AT_MS).toBe(2000);
    expect(SKIP_AVAILABLE_AT_MS).toBeLessThan(
      OPENING_BEATS[OPENING_BEATS.length - 1].at,
    );
  });
});

describe("storm soundscape", () => {
  // The generated WAVs on disk (a lazy glob lists the files and loads nothing).
  const generated = new Set(
    Object.keys(import.meta.glob("../../../public/audio/**/*.wav")).map((key) =>
      key.replace("../../../public", ""),
    ),
  );
  const fileExists = (path: string) => generated.has(path);

  // Spec 03 added the Enchanted Atlas sounds to public/audio. The Opening
  // Experience (with the Society hall and shared effects) keeps exactly its
  // own 11 files; the Atlas files are checked separately below.
  const ATLAS_WAVS = [
    "/audio/atlas/atlas-theme.wav",
    "/audio/atlas/sea-night.wav",
    "/audio/atlas/wind-chimes.wav",
    "/audio/sfx/ui/realm-select.wav",
    "/audio/sfx/ui/realm-enter.wav",
  ];
  const OPENING_WAVS = [
    "/audio/opening/gothic-ambience.wav",
    "/audio/opening/storm-rain.wav",
    "/audio/opening/wind-soft.wav",
    "/audio/opening/thunder-distant.wav",
    "/audio/opening/door-open.wav",
    "/audio/opening/title-reveal.wav",
    "/audio/intro/society-hall.wav",
    "/audio/intro/hearth-crackle.wav",
    "/audio/sfx/characters/morrow-chime.wav",
    "/audio/sfx/ui/button-click.wav",
    "/audio/sfx/ui/begin-adventure.wav",
  ];

  // Spec 04 (approved test change): the realm audio lives only in these
  // designated places (design §9.1) and is checked by the Spec 04 audio tests.
  // Any other new file, including one in a shared folder such as
  // /audio/music/ or /audio/sfx/ui/, still fails the exact checks below.
  const SPEC04_REALM_IDS = [
    "whispering-wilds",
    "midnight-athenaeum",
    "clockwork-crypt",
    "thornveil-conservatory",
    "peculiar-atelier",
    "hollow-hearth",
  ];
  const isSpec04Audio = (path: string) =>
    path.startsWith("/audio/sfx/realm/") ||
    path.startsWith("/audio/sfx/feedback/") ||
    SPEC04_REALM_IDS.some(
      (id) =>
        path === `/audio/music/${id}.wav` ||
        path.startsWith(`/audio/ambience/${id}/`),
    );
  const openingAndAtlas = [...generated].filter((p) => !isSpec04Audio(p));

  it("finds the generated audio files", () => {
    const opening = openingAndAtlas.filter((p) => !ATLAS_WAVS.includes(p));
    expect(opening.length).toBe(11);
    expect(opening.sort()).toEqual([...OPENING_WAVS].sort());
  });

  it("finds the five Enchanted Atlas files at their expected paths, and nothing else", () => {
    for (const path of ATLAS_WAVS) expect(fileExists(path), path).toBe(true);
    expect(openingAndAtlas.length).toBe(
      OPENING_WAVS.length + ATLAS_WAVS.length,
    );
  });

  it("plays the ambience bed and rain from the start", () => {
    expect(STORM_SOUNDSCAPE_START.music).toBe(
      "/audio/opening/gothic-ambience.wav",
    );
    expect(STORM_SOUNDSCAPE_START.ambience).toEqual([
      "/audio/opening/storm-rain.wav",
    ]);
  });

  it("adds wind on channel 1 and keeps music and rain unchanged", () => {
    expect(STORM_SOUNDSCAPE_FULL.music).toBe(STORM_SOUNDSCAPE_START.music);
    expect(STORM_SOUNDSCAPE_FULL.ambience[0]).toBe(
      STORM_SOUNDSCAPE_START.ambience[0],
    );
    expect(STORM_SOUNDSCAPE_FULL.ambience[1]).toBe(
      "/audio/opening/wind-soft.wav",
    );
    expect(STORM_SOUNDSCAPE_FULL.ambience.length).toBeLessThanOrEqual(3);
  });

  it("points only at generated files", () => {
    for (const scape of [STORM_SOUNDSCAPE_START, STORM_SOUNDSCAPE_FULL]) {
      const paths = [scape.music, ...scape.ambience].filter(
        (p): p is string => p !== null,
      );
      for (const path of paths) expect(fileExists(path), path).toBe(true);
    }
  });
});
