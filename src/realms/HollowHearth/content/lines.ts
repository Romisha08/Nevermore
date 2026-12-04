// Every shared child-facing line of the Hollow Hearth (design §5.6, §6.16–6.18, §7.6). 12 words
// or fewer, positive first, none of the forbidden words, no "good, bad, right or wrong" judgement,
// and never a hint of how many activities wake the finale (REQ-R02-11). The tests scan this file
// and every content file. Content is unreviewed until an educator checks it (REQ-R19).

/** The lamplighter who hosts the activities (design §7.6, provisional name D7). */
export const HOST = "Tobias";

/** The approved greeting (design §7.6). */
export const GREETING =
  "Good evening, little friend. The village needs some warm light.";

export const ACTIVITY_TEXT = {
  "what-are-they-feeling": {
    title: "What Are They Feeling?",
    place: "The edge of the square",
    hook: "Look closely at faces and shoulders. What might they feel?",
    instruction: "Let’s look closely. Faces and shoulders can tell us a lot.",
    hotspot: "What Are They Feeling? A villager at the square",
    reveal: "The bakery is glowing, and Mabel opens her door!",
  },
  "walk-in-their-shoes": {
    title: "Walk in Their Shoes",
    place: "Two houses and the path between",
    hook: "See one moment from two sides.",
    instruction:
      "Everyone sees things a little differently. Let’s walk in their shoes.",
    hotspot: "Walk in Their Shoes: two houses and their path",
    reveal: "The houses light up, and neighbours share the bench!",
  },
  "kindness-choice": {
    title: "The Kindness Choice",
    place: "The lamp post and notice board",
    hook: "A little problem. Which kind way will you try?",
    instruction: "There’s often more than one kind way. Let’s try a few.",
    hotspot: "The Kindness Choice: the lamp post and notice board",
    reveal: "The fountain flows, and lanterns light along the street!",
  },
} as const;

/** What Are They Feeling? (design §6.16). */
export const FEELING_LINES = {
  look: "Look closer",
  face: "Face",
  body: "Body",
  situation: "What is around them",
  tokens: "Feelings",
  heart: "Heart-lantern",
  unsure: "I’m not sure",
  unsureReply: "That’s okay! Let’s look at the eyebrows together.",
  another: "Could it be another feeling too?",
  anotherYes: "Yes, let’s look again",
  carryOn: "On we go",
} as const;

/** Tobias's gentle "not yet" for a less likely feeling (design §6.16). */
export function couldBe(name: string): string {
  return `That could be. What else do ${name}’s shoulders tell us?`;
}

/** Walk in Their Shoes (design §6.17). */
export const SHOES_LINES = {
  strip: "What happened",
  shoes: "Glowing shoes",
  stepIn: "Step into",
  thinkPrompt: "What might they be feeling or thinking?",
  responses: "Kind ways to help",
  responsePrompt: "Choose a kind way, and watch what happens.",
  thoughts: "Thought lanterns",
} as const;

/** Tobias's nudge when the second side has not been visited (a prompt, not a "not yet"). */
export function hasASide(name: string): string {
  return `${name} has a side too. Shall we visit?`;
}

export function shoesOf(name: string): string {
  return `${name}’s shoes`;
}

/** Kindness Choice (design §6.18). */
export const KINDNESS_LINES = {
  tapPrompt: "Tap each friend to hear how they feel.",
  choosePrompt: "Which kind way will you try?",
  friends: "Friends in this moment",
  lanterns: "Kind ways",
  tryAnother: "Try another way",
  anotherPrompt: "That helped a little. Is there another kind way?",
  carryOn: "On we go",
} as const;

export function hearFriend(name: string): string {
  return `Hear ${name}`;
}

export const FINALE_CAPTIONS = [
  { atMs: 1000, text: "The village is talking again." },
  // Design §5.6 puts this at 7.5 s. FinaleLayer gives each caption at least 3 s inside its 8 s cap,
  // so it starts at 5 s, as the Athenaeum and Thornveil moved theirs.
  { atMs: 5000, text: "Thank you, little friend!" },
] as const;

/** Every shared line above, for the language scan. */
export const ALL_HEARTH_LINES: readonly string[] = [
  GREETING,
  ...Object.values(ACTIVITY_TEXT).flatMap((a) => Object.values(a)),
  ...Object.values(FEELING_LINES),
  couldBe("Wren"),
  ...Object.values(SHOES_LINES),
  hasASide("Ferris"),
  shoesOf("Mabel"),
  ...Object.values(KINDNESS_LINES),
  hearFriend("Dame Hester"),
  ...FINALE_CAPTIONS.map((c) => c.text),
];
