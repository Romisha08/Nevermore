// Every child-facing line of the Whispering Wilds (design §5.1, §6.1–6.3,
// §7.1). 12 words or fewer, positive first, none of the forbidden words, and
// never a hint of how many activities wake the finale (REQ-R02-11). The tests
// scan this file. Content is unreviewed until an educator checks it (REQ-R19).

export const SALEM = "Salem";

export const GREETING =
  "Hello, little problem-solver! The forest needs your help.";

export const ACTIVITY_TEXT = {
  "lost-forest-paths": {
    title: "Lost Forest Paths",
    hook: "Help the stones remember where they go.",
    instruction: "Put a stone in each gap so the pattern continues.",
    story: "These stones know where they go. Can you help them remember?",
    hotspot: "Start here: the stone path",
    reveal: "The path is glowing!",
  },
  "firefly-sequence": {
    title: "The Firefly Sequence",
    hook: "Watch the fireflies dance, then light them again.",
    instruction: "Watch the fireflies, then tap them in the same order.",
    story: "Watch them dance, then show them you remember.",
    hotspot: "The branch where fireflies rest",
    reveal: "The fireflies are home in the trees!",
  },
  "ancient-tree-riddles": {
    title: "The Ancient Tree’s Riddles",
    hook: "Find the special thing the old tree is wishing for.",
    instruction: "Look at each thing, then offer the one that fits.",
    story: "It wants something special. Look closely at what the forest has.",
    hotspot: "The carved face of the Whispering Tree",
    reveal: "The tree’s carvings are glowing!",
  },
} as const;

export const PATH_LINES = {
  fit: "That’s the one!",
  notYet: "Almost! Let’s look at the pattern again.",
  hollow: "Which stone does not belong with the others?",
} as const;

export const FIREFLY_LINES = {
  watch: "Watch closely.",
  yourTurn: "Your turn! Tap them in order.",
  watchAgain: "Watch again",
  replay: "Let’s watch up to there again.",
} as const;

export const RIDDLE_LINES = {
  offer: "Offer to the tree",
  examine: "Tap a thing to look closely.",
} as const;

export const FINALE_CAPTIONS = [
  { atMs: 500, text: "The Whispering Tree is waking." },
  { atMs: 4500, text: "Thank you, little problem-solver!" },
] as const;

/** Every line above, for the language scan. */
export const ALL_WILDS_LINES: readonly string[] = [
  GREETING,
  ...Object.values(ACTIVITY_TEXT).flatMap((a) => Object.values(a)),
  ...Object.values(PATH_LINES),
  ...Object.values(FIREFLY_LINES),
  ...Object.values(RIDDLE_LINES),
  ...FINALE_CAPTIONS.map((c) => c.text),
];
