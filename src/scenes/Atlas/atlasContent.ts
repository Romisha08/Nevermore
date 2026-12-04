import type { RealmId } from "@core/types/realm";

// ═══════════════════════════════════════════════════════════════════════════
// Child-facing wording for the Atlas (design §15.2, §15.3). Lines are 15 words
// or fewer, in age-5 vocabulary. No "first", "next" (in kingdom text), "finish",
// "recommended", "step", "locked" or other progress or blocking words.
// ═══════════════════════════════════════════════════════════════════════════

/** One sentence per kingdom: what the child does there. Names and taglines come from the realm registry. */
export const KINGDOM_SENTENCES: Record<RealmId, string> = {
  "whispering-wilds":
    "Follow clues and patterns hidden in the whispering forest.",
  "midnight-athenaeum":
    "Find words and stories in a library full of moonlit books.",
  "clockwork-crypt":
    "Count gears and solve number puzzles inside the great clock.",
  "thornveil-conservatory":
    "Look closely at plants and creatures, and see how nature works.",
  "peculiar-atelier":
    "Draw, invent and try wild ideas in a workshop of wonders.",
  "hollow-hearth":
    "Share kind feelings and learn how friends care for each other.",
};

/**
 * What the child learns in each kingdom, in child words (as built, at the
 * owner's request). A plain version of each realm's registry theme, which
 * stays adult-facing and is never shown.
 */
export const KINGDOM_SKILLS: Record<RealmId, string> = {
  "whispering-wilds": "Patterns, clues and clever thinking",
  "midnight-athenaeum": "Letters, words and stories",
  "clockwork-crypt": "Counting, numbers and shapes",
  "thornveil-conservatory": "Plants, animals and how nature grows",
  "peculiar-atelier": "Drawing, making and big ideas",
  "hollow-hearth": "Feelings, kindness and friendship",
};

export const STATUS_TEXT = {
  unvisited: "Not explored yet",
  visited: "Visited",
} as const;

export type KingdomStatus = keyof typeof STATUS_TEXT;

export const ATLAS_STRINGS = {
  heading: "The Enchanted Atlas",
  mapDescription:
    "A map of a magical world with a castle in the middle and six kingdoms around it.",
  stageLabel: "Map of the Enchanted Atlas",
  listLabel: "The six kingdoms",
  castleName: "The Curious Children's Society castle",
  enter: "Enter",
  close: "Close",
  help: "Help",
  skip: "Skip",
  next: "Next →",
  okay: "Okay!",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  wholeMap: "Show the whole map",
  kingdoms: "Kingdoms",
  pickerTitle: "Choose a kingdom",
  skillsLabel: "You'll learn:",
  loading: "Opening the Atlas…",
} as const;

/** The accessible name of a kingdom button: visible name plus status (REQ-A06-03). */
export function kingdomAccessibleName(
  name: string,
  status: KingdomStatus,
): string {
  return `${name}, ${STATUS_TEXT[status].toLowerCase()}`;
}

/** The polite live-region text announced when a kingdom is selected (REQ-A06-06). */
export function kingdomAnnouncement(
  name: string,
  status: KingdomStatus,
  sentence: string,
): string {
  return `${name}. ${STATUS_TEXT[status]}. ${sentence}`;
}

/** Count the words in a line (a word is a run of non-space characters containing a letter or digit). */
export function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Words that must never appear in kingdom-facing child text (REQ-A04-04, A04-09, A12-03). */
export const FORBIDDEN_WORDS: readonly string[] = [
  "locked",
  "blocked",
  "denied",
  "forbidden",
  "wrong",
  "failed",
  "mistake",
  "next",
  "first",
  "finish",
  "recommended",
  "step",
];

export function findForbiddenWords(text: string): string[] {
  const lower = text.toLowerCase();
  return FORBIDDEN_WORDS.filter((w) => new RegExp(`\\b${w}\\b`).test(lower));
}
