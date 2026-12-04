// Every child-facing line of the Midnight Athenaeum (design §5.2, §6.4–6.6,
// §7.2). 12 words or fewer, positive first, none of the forbidden words, and
// never a hint of how many activities wake the finale (REQ-R02-11). The tests
// scan this file. Content is unreviewed until an educator checks it (REQ-R19).

export const QUILL = "Professor Quill";

export const GREETING = "Welcome, little reader! The words need finding.";

export const ACTIVITY_TEXT = {
  "letter-hunt": {
    title: "The Letter Hunt",
    hook: "Each book has a missing letter. Can you find it?",
    instruction: "Look at the picture. Put a letter block in the gap.",
    hotspot: "The Letter Hunt: the golden letter book",
    reveal: "The shelves are full of glowing books!",
  },
  "words-come-alive": {
    title: "Words Come Alive",
    hook: "Wake each sleepy word by showing it its picture.",
    instruction: "Read the word, then move it to its picture.",
    hotspot: "Words Come Alive: the turquoise word book",
    reveal: "Little word creatures float above the books!",
  },
  "broken-storybook": {
    title: "The Broken Storybook",
    hook: "Put the story pages back in order.",
    instruction: "Put the pages in order, then read the story.",
    hotspot: "The Broken Storybook: the plum storybook",
    reveal: "The storybook’s pages are lifting!",
  },
} as const;

export const LETTER_LINES = {
  notYet: "Look at the picture. What sound do you hear?",
  blocks: "Letter blocks",
} as const;

export const WORD_LINES = {
  notYet: "That one’s not ready to wake. Look at the first letter.",
  ribbon: "The word ribbon",
  cases: "Pictures on the desk",
} as const;

export const STORY_LINES = {
  read: "Read the story",
  reading: "The book is reading the story.",
  notYet: "Let’s look at this page again.",
  flows: "The story flows beautifully!",
  pile: "Loose pages",
  slots: "Story pages",
} as const;

export const FINALE_CAPTIONS = [
  { atMs: 1000, text: "The stories are waking up." },
  { atMs: 5000, text: "Thank you, little storyteller!" },
] as const;

/** Every line above, for the language scan. */
export const ALL_ATH_LINES: readonly string[] = [
  GREETING,
  ...Object.values(ACTIVITY_TEXT).flatMap((a) => Object.values(a)),
  ...Object.values(LETTER_LINES),
  ...Object.values(WORD_LINES),
  ...Object.values(STORY_LINES),
  ...FINALE_CAPTIONS.map((c) => c.text),
];
