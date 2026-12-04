import { lettersOf } from "../../content/pictures/library";
import type { LetterWord } from "./content";

// Pure rules for the Letter Hunt (design §6.4).

/** Letters that are easy to mix up. They never share an option set at tiers 1 and 2. */
export const LOOK_ALIKE_PAIRS: readonly (readonly [string, string])[] = [
  ["B", "D"],
  ["P", "Q"],
  ["M", "W"],
];

export function hasLookAlikePair(options: readonly string[]): boolean {
  const set = new Set(options.map((o) => o.toUpperCase()));
  return LOOK_ALIKE_PAIRS.some(([a, b]) => set.has(a) && set.has(b));
}

/** The block ids for a word: one per option, in order. */
export function blockIds(item: LetterWord): string[] {
  return item.options.map((_, i) => `${item.id}-block-${String(i)}`);
}

export function letterOfBlock(
  item: LetterWord,
  blockId: string,
): string | undefined {
  const index = blockIds(item).indexOf(blockId);
  return index === -1 ? undefined : item.options[index];
}

/** Does this letter belong in the gap at `index`? */
export function fitsGap(
  item: LetterWord,
  index: number,
  letter: string,
): boolean {
  return item.gaps.includes(index) && item.word[index] === letter;
}

/** True when the options hold every missing letter, as many times as it is needed. */
export function optionsCoverGaps(item: LetterWord): boolean {
  const left = [...item.options];
  for (const g of item.gaps) {
    const at = left.indexOf(item.word[g]);
    if (at === -1) return false;
    left.splice(at, 1);
  }
  return true;
}

/** The blocks that do not belong anywhere in this word (the hint ladder takes two away). */
export function spareBlocks(item: LetterWord): string[] {
  const needed = item.gaps.map((g) => item.word[g]);
  const ids = blockIds(item);
  return ids.filter((_, i) => {
    const letter = item.options[i];
    const at = needed.indexOf(letter);
    if (at === -1) return true;
    needed.splice(at, 1);
    return false;
  });
}

/** How the word reads for a screen reader, for example "C, gap, T". */
export function spokenPattern(
  item: LetterWord,
  filled: ReadonlySet<number>,
): string {
  return lettersOf(item.word)
    .map((letter, i) =>
      item.gaps.includes(i) && !filled.has(i) ? "gap" : letter,
    )
    .join(", ");
}
