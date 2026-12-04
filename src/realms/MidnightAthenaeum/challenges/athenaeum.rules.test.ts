import { describe, expect, it } from "vitest";

import { findForbidden, wordCount } from "@core/realm/feedbackCopy";

import { hasPicture } from "../content/pictures/library";
import { STORIES } from "./BrokenStorybook/content";
import {
  acceptedOrders,
  firstMisfit,
  nextCorrectPage,
  shuffledPages,
} from "./BrokenStorybook/rules";
import { LETTER_WORDS } from "./LetterHunt/content";
import {
  fitsGap,
  hasLookAlikePair,
  optionsCoverGaps,
  spareBlocks,
  spokenPattern,
} from "./LetterHunt/rules";
import { WORD_ROUNDS } from "./WordsComeAlive/content";

const tiers = [1, 2, 3] as const;

describe("Letter Hunt word bank (design §6.4)", () => {
  const all = tiers.flatMap((t) => LETTER_WORDS[t].map((w) => [t, w] as const));

  it.each(all.map(([t, w]) => [w.word, t, w]))(
    "%s (tier %i) has a picture and every missing letter among its blocks",
    (_w, _t, item) => {
      expect(hasPicture(item.picture)).toBe(true);
      expect(optionsCoverGaps(item)).toBe(true);
      for (const g of item.gaps)
        expect(fitsGap(item, g, item.word[g])).toBe(true);
    },
  );

  it("tier 1: three letters, the middle one missing, three blocks", () => {
    for (const w of LETTER_WORDS[1])
      expect([w.word.length, w.gaps, w.options.length]).toEqual([3, [1], 3]);
  });

  it("tier 2: four letters, one missing, four blocks", () => {
    for (const w of LETTER_WORDS[2])
      expect([w.word.length, w.gaps.length, w.options.length]).toEqual([
        4, 1, 4,
      ]);
  });

  it("tier 3: five or six letters, one or two missing, up to six blocks", () => {
    for (const w of LETTER_WORDS[3]) {
      expect(w.word.length).toBeGreaterThanOrEqual(5);
      expect(w.gaps.length).toBeLessThanOrEqual(2);
      expect(w.options.length).toBeLessThanOrEqual(6);
    }
  });

  it("b/d, p/q and m/w never share an option set at tiers 1 and 2", () => {
    for (const t of [1, 2] as const)
      for (const w of LETTER_WORDS[t])
        expect(hasLookAlikePair(w.options), w.word).toBe(false);
    expect(hasLookAlikePair(["B", "A", "D"])).toBe(true);
  });

  it("spare blocks never include a needed letter, and the word reads with its gaps", () => {
    const apple = LETTER_WORDS[3].find((w) => w.word === "APPLE");
    if (!apple) throw new Error("no APPLE");
    expect(spareBlocks(apple)).toHaveLength(3);
    expect(spokenPattern(LETTER_WORDS[1][0], new Set())).toBe("C, gap, T");
  });
});

describe("Words Come Alive rounds (design §6.5)", () => {
  const all = tiers.flatMap((t) => WORD_ROUNDS[t]);

  it("has eighteen different words, each with its own picture and a waking line", () => {
    expect(new Set(all.map((r) => r.word)).size).toBe(18);
    for (const r of all) {
      expect(r.options).toContain(r.picture);
      for (const p of r.options) expect(hasPicture(p), p).toBe(true);
      expect(findForbidden(r.line)).toEqual([]);
      expect(wordCount(r.line)).toBeLessThanOrEqual(12);
    }
  });

  it("offers 3, then 4, then 5 pictures, all different", () => {
    tiers.forEach((t, i) => {
      for (const r of WORD_ROUNDS[t]) {
        expect(r.options).toHaveLength(3 + i);
        expect(new Set(r.options).size).toBe(r.options.length);
      }
    });
  });
});

describe("Broken Storybook stories (design §6.6)", () => {
  const all = tiers.flatMap((t) => STORIES[t].map((s) => [t, s] as const));

  it("has 3 pages at tier 1 and 4 at tiers 2 and 3, each described in words and drawn from the library", () => {
    for (const [t, s] of all) {
      expect(s.pages).toHaveLength(t === 1 ? 3 : 4);
      for (const p of s.pages) {
        expect(p.caption.length).toBeGreaterThan(0);
        expect(findForbidden(p.caption)).toEqual([]);
        expect(wordCount(p.caption)).toBeLessThanOrEqual(12);
        for (const [name] of p.parts) expect(hasPicture(name), name).toBe(true);
      }
    }
  });

  it.each(all.map(([, s]) => [s.id, s]))(
    "%s: every accepted order flows, and a swap stops at the first page that does not fit",
    (_id, story) => {
      for (const order of acceptedOrders(story))
        expect(firstMisfit(story, order)).toBe(-1);
      const ids = story.pages.map((p) => p.id);
      const swapped = [ids[0], ids[2], ids[1], ...ids.slice(3)];
      expect(firstMisfit(story, swapped)).toBe(1);
      expect(firstMisfit(story, [ids[0], null, ...ids.slice(2)])).toBe(1);
      expect(nextCorrectPage(story, [ids[0]], 1)).toBe(ids[1]);
    },
  );

  it("the loose pages never start in story order, and the same seed gives the same pile", () => {
    for (const [, s] of all) {
      for (const seed of [1, 2, 3, 99]) {
        const pile = shuffledPages(s, seed);
        expect(pile).not.toEqual(s.pages.map((p) => p.id));
        expect(pile).toEqual(shuffledPages(s, seed));
      }
    }
  });
});
