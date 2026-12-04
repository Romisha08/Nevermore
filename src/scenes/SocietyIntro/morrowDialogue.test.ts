import { describe, expect, it } from "vitest";

import { HALL_SOUNDSCAPE } from "./intro.audio";
import { INTRO_BEATS } from "./introSequence";
import { MORROW_DIALOGUE, wordCount } from "./morrowDialogue";

describe("Morrow's dialogue", () => {
  it("has 3–5 lines", () => {
    expect(MORROW_DIALOGUE.length).toBeGreaterThanOrEqual(3);
    expect(MORROW_DIALOGUE.length).toBeLessThanOrEqual(5);
  });

  it("keeps every line to 15 words or fewer", () => {
    for (const line of MORROW_DIALOGUE) {
      expect(wordCount(line.text), line.text).toBeLessThanOrEqual(15);
    }
  });

  it("uses the five approved lines, word for word and in order (design §3.2)", () => {
    expect(MORROW_DIALOGUE.map((line) => line.text)).toEqual([
      "Oh! A visitor! Hello there. I'm Morrow, keeper of the castle's secrets.",
      "Welcome to the Curious Children's Society, where every question is a key.",
      "Beyond these walls are six secret lands, full of puzzles and wonders.",
      "I can't open them alone… but I have a feeling you can.",
      "Shall we go exploring? Stay curious. That's our explorer's motto!",
    ]);
  });

  it("matches the word counts in the design table", () => {
    expect(MORROW_DIALOGUE.map((line) => wordCount(line.text))).toEqual([
      12, 12, 12, 12, 10,
    ]);
  });

  it("is all spoken by Morrow", () => {
    expect(MORROW_DIALOGUE.map((line) => line.speaker)).toEqual(
      Array<string>(MORROW_DIALOGUE.length).fill("Morrow"),
    );
  });
});

describe("intro beats", () => {
  it("arrive at 0 ms, Morrow at 800 ms, dialogue at 2 000 ms", () => {
    expect(INTRO_BEATS).toEqual([
      { phase: "arrive", at: 0 },
      { phase: "morrow", at: 800 },
      { phase: "dialogue", at: 2000 },
    ]);
    for (let i = 1; i < INTRO_BEATS.length; i++) {
      expect(INTRO_BEATS[i].at).toBeGreaterThan(INTRO_BEATS[i - 1].at);
    }
  });
});

describe("hall soundscape", () => {
  // The generated WAVs on disk (a lazy glob lists the files and loads nothing).
  const generated = new Set(
    Object.keys(import.meta.glob("../../../public/audio/**/*.wav")).map((key) =>
      key.replace("../../../public", ""),
    ),
  );

  it("plays the hall music and the hearth crackle", () => {
    expect(HALL_SOUNDSCAPE.music).toBe("/audio/intro/society-hall.wav");
    expect(HALL_SOUNDSCAPE.ambience).toEqual([
      "/audio/intro/hearth-crackle.wav",
    ]);
  });

  it("points only at generated files", () => {
    const paths = [HALL_SOUNDSCAPE.music, ...HALL_SOUNDSCAPE.ambience].filter(
      (p): p is string => p !== null,
    );
    for (const path of paths) expect(generated.has(path), path).toBe(true);
  });
});
