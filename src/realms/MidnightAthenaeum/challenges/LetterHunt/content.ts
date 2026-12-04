import type { ContentPool } from "@core/realm/contentPicker";

// The Letter Hunt word bank (design §6.4). Every word has a picture from the
// shared library; the picture is always shown, so the word is never the only
// clue. Content is unreviewed until an educator checks it (REQ-R19).

export interface LetterWord {
  id: string;
  /** Capital letters. */
  word: string;
  picture: string;
  /** Indexes of the missing letters. */
  gaps: readonly number[];
  /** The letter blocks offered: every missing letter, plus a few others. */
  options: readonly string[];
}

const w = (word: string, gaps: number[], options: string): LetterWord => ({
  id: word.toLowerCase(),
  word,
  picture: word.toLowerCase(),
  gaps,
  options: Array.from(options),
});

export const LETTER_WORDS: ContentPool<LetterWord> = {
  // Three-letter words, the middle letter missing, 3 blocks.
  1: [
    w("CAT", [1], "AOI"),
    w("DOG", [1], "OAE"),
    w("SUN", [1], "UIA"),
    w("HAT", [1], "AEO"),
    w("PIG", [1], "IAU"),
    w("BED", [1], "EOA"),
    w("CUP", [1], "UAI"),
    w("BUS", [1], "UEO"),
  ],
  // Four-letter words, one letter missing, 4 blocks.
  2: [
    w("MOON", [0], "MSTR"),
    w("BOOK", [0], "BLHC"),
    w("STAR", [1], "TKLN"),
    w("TREE", [1], "RHSF"),
    w("DUCK", [0], "DLTS"),
    w("KITE", [2], "TMNL"),
  ],
  // Five- and six-letter words, one or two letters missing, up to 6 blocks.
  3: [
    w("APPLE", [1, 2], "PPDTL"),
    w("TIGER", [0, 3], "TEFARK"),
    w("PLANE", [1], "LRNT"),
    w("CLOUD", [2, 4], "ODBAE"),
    w("HOUSE", [0], "HMNK"),
    w("GARDEN", [3, 4], "DEBAOI"),
  ],
};
