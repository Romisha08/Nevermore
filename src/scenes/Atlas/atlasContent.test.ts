import { describe, expect, it } from "vitest";

import { REALM_IDS } from "@core/types/realm";
import { realmRegistry } from "@core/routing/realmRegistry";

import {
  ATLAS_STRINGS,
  KINGDOM_SENTENCES,
  KINGDOM_SKILLS,
  STATUS_TEXT,
  countWords,
  findForbiddenWords,
  kingdomAccessibleName,
  kingdomAnnouncement,
} from "./atlasContent";

describe("atlasContent", () => {
  it("has a sentence of 15 words or fewer for every realm", () => {
    for (const id of REALM_IDS) {
      expect(countWords(KINGDOM_SENTENCES[id])).toBeLessThanOrEqual(15);
      expect(KINGDOM_SENTENCES[id].length).toBeGreaterThan(10);
    }
  });

  it("uses no forbidden word in any kingdom-facing string", () => {
    const strings: string[] = [
      ...Object.values(KINGDOM_SENTENCES),
      ...Object.values(STATUS_TEXT),
      ATLAS_STRINGS.mapDescription,
      ATLAS_STRINGS.stageLabel,
      ATLAS_STRINGS.listLabel,
      ATLAS_STRINGS.castleName,
      ATLAS_STRINGS.enter,
      ATLAS_STRINGS.close,
      ATLAS_STRINGS.help,
      ATLAS_STRINGS.zoomIn,
      ATLAS_STRINGS.zoomOut,
      ATLAS_STRINGS.wholeMap,
      ATLAS_STRINGS.kingdoms,
      ATLAS_STRINGS.pickerTitle,
      ATLAS_STRINGS.loading,
      ATLAS_STRINGS.heading,
      ...REALM_IDS.flatMap((id) => [
        realmRegistry[id].name,
        realmRegistry[id].tagline,
      ]),
    ];
    for (const s of strings) expect(findForbiddenWords(s), s).toEqual([]);
  });

  it("describes what each kingdom teaches in a few child words, with no forbidden word", () => {
    for (const id of REALM_IDS) {
      const s = KINGDOM_SKILLS[id];
      expect(countWords(s), s).toBeLessThanOrEqual(8);
      expect(findForbiddenWords(s), s).toEqual([]);
      // The adult-facing registry theme is never what the child sees.
      expect(s).not.toBe(realmRegistry[id].educationalTheme);
    }
    expect(findForbiddenWords(ATLAS_STRINGS.skillsLabel)).toEqual([]);
  });

  it("puts the visible name and the status in the accessible name", () => {
    for (const id of REALM_IDS) {
      const name = realmRegistry[id].name;
      expect(kingdomAccessibleName(name, "unvisited")).toBe(
        `${name}, not explored yet`,
      );
      expect(kingdomAccessibleName(name, "visited")).toBe(`${name}, visited`);
    }
  });

  it("announces name, status and sentence", () => {
    expect(
      kingdomAnnouncement(
        "The Hollow Hearth",
        "visited",
        "Share kind feelings.",
      ),
    ).toBe("The Hollow Hearth. Visited. Share kind feelings.");
  });

  it("counts words sensibly and finds forbidden words", () => {
    expect(countWords("Look! The Atlas, a whole world.")).toBe(6);
    expect(findForbiddenWords("This is locked and the next one")).toEqual([
      "locked",
      "next",
    ]);
    expect(findForbiddenWords("Unlocking is not a word here")).toEqual([]);
  });

  it("names no realm character", () => {
    const text = JSON.stringify([KINGDOM_SENTENCES, ATLAS_STRINGS]);
    for (const name of ["Salem", "Quill", "Tick-Tock"])
      expect(text).not.toContain(name);
  });
});
