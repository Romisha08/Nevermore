import { describe, expect, it } from "vitest";

import { countWords, findForbiddenWords } from "./atlasContent";
import {
  CASTLE_LINES,
  ENTER_LINE,
  HELP_LINE,
  HELP_ZOOM_LINE,
  IDLE_CAPTION,
  WELCOME_LINES,
} from "./morrowAtlasDialogue";

const ALL = [
  ...WELCOME_LINES,
  ...CASTLE_LINES,
  HELP_LINE,
  HELP_ZOOM_LINE,
  ENTER_LINE,
  IDLE_CAPTION,
];

describe("morrowAtlasDialogue", () => {
  it("has a three-line welcome and four castle lines", () => {
    expect(WELCOME_LINES).toHaveLength(3);
    expect(CASTLE_LINES).toHaveLength(4);
  });

  it("keeps every line to 15 words or fewer", () => {
    for (const line of ALL)
      expect(countWords(line), line).toBeLessThanOrEqual(15);
  });

  it("uses no forbidden word, so Morrow never points to an order or a block", () => {
    for (const line of ALL) expect(findForbiddenWords(line), line).toEqual([]);
  });

  it("never tells the child to press an Enter or Explore button (there is none)", () => {
    for (const line of ALL)
      expect(line, line).not.toMatch(
        /\b(enter|explore) (button|when)\b|\btap enter\b|\bpress\b/i,
      );
    expect(HELP_LINE).toBe("Peek at any land you like, then tap it to visit!");
  });

  it("matches the approved copy", () => {
    expect(WELCOME_LINES[0]).toBe(
      "Look! The Enchanted Atlas, a whole world waiting for curious explorers.",
    );
    expect(ENTER_LINE).toBe("Off we go! Stay curious!");
    expect(IDLE_CAPTION).toBe("Where shall we explore?");
  });
});
