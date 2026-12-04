// Every fixed child-facing line of the Peculiar Atelier (design §5.5, §6.13–6.15, §7.5). 12 words
// or fewer, positive first, none of the forbidden words, and never a hint of how many activities
// wake the finale (REQ-R02-11). The tests scan this file. Content is unreviewed until an educator
// checks it (REQ-R19).

/** The inventor (design §7.5, provisional name D7). */
export const KEEPER = "Barnaby Fizzwick";

/** His little teapot-shaped steam bot (design §7.5, provisional name D7). */
export const WHISTLE = "Whistle";

/** The approved greeting (design §7.5). */
export const GREETING =
  "Oh, hello! My ideas are all stuck. Shall we make something?";

/** The three workshop places carry the approved activity ids (design §5.5 hotspots). */
export const ACTIVITY_TEXT = {
  "impossible-invention": {
    title: "The Impossible Invention",
    place: "The Workbench",
    hook: "Build a machine nobody has ever seen.",
    instruction: "Add parts, then pull the lever to see it go!",
    hotspot: "The Impossible Invention: the workbench",
    reveal: "Your invention is floating over the workshop!",
  },
  "peculiar-creature": {
    title: "Design a Peculiar Creature",
    place: "The Creature Pod",
    hook: "Invent a brand-new creature, as peculiar as you like.",
    instruction: "Choose its parts, then wake it up!",
    hotspot: "Design a Peculiar Creature: the creature pod",
    reveal: "Your creature is peeking out of its crate!",
  },
  "colour-alchemy": {
    title: "The Colour Alchemy",
    place: "The Colour Shelf",
    hook: "Mix magic colours and paint the grey machines.",
    instruction: "Pick two bottles to mix, then paint!",
    hotspot: "The Colour Alchemy: the shelf of colour bottles",
    reveal: "The airship and the mural are full of colour!",
  },
} as const;

/** The Impossible Invention (design §6.13). */
export const INVENTION_LINES = {
  story: "I can't think of a single idea. Could you make something new?",
  chooseBase: "Choose a base",
  bases: "Bases",
  parts: "Parts",
  snaps: "Snap points",
  turntable: "Turntable",
  turnLeft: "Turn left",
  turnRight: "Turn right",
  lever: "Pull the lever",
  // Design §6.13 says "one more part"; the shared scanner keeps "one more" out of every line
  // (it could hint at the finale threshold), so the same meaning uses "another".
  oneMore: "It would love another part.",
  whistleBrings: "Whistle brings you a part.",
  whistleAttaches: "Whistle snaps on a part. Now pull the lever!",
  save: "Save to the shelf",
  saved: "Your invention is on the shelf!",
  shelfFull: "The shelf is full. Your invention still works!",
  anotherName: "Another name",
  next: "Ready for the next idea",
  done: "All done",
  pickPart: "Choose a part, then a snap point.",
  emptySnap: "Empty",
  remove: "Take this part off",
} as const;

/** Barnaby's warm reactions to what an invention did (design §6.13), never a score. */
export const INVENTION_REACTIONS = {
  "lift-bounce": "It flies and bounces at the same time!",
  wobble: "It wobbles with joy! How wonderful.",
  lift: "It floats up into the sky!",
  roll: "It rolls off on a grand adventure!",
  zoom: "Zoom! What a speedy machine!",
  carry: "A tiny friend is riding along!",
  glow: "It glows like a little lantern!",
  tick: "Tick, tick! Every gear is busy.",
  other: "I have never seen anything like it!",
} as const;

/** Design a Peculiar Creature (design §6.14). */
export const CREATURE_LINES = {
  // Design §6.14's line is 13 words; trimmed to stay within the 12-word rule, same meaning.
  story: "Let's invent a new one, as peculiar as you like.",
  round1: "Choose a body and some eyes.",
  round2: "Add ears, wings and a tail, or leave any out.",
  round3: "Choose a colour and something to wear.",
  round4: "Choose a name, then wake it up!",
  // Design §6.14 says "one more thing"; "one more" is kept out of every line (see above).
  oneMore: "Just choose something here and it will be ready.",
  whistleSuggests: "Whistle has an idea for you.",
  whistlePicks: "Whistle picked one. Do you like it?",
  next: "Next",
  wake: "Wake it up!",
  done: "Send it to the workshop",
  saved: "Your creature is on the shelf!",
  shelfFull: "The shelf is full, but your creature is awake!",
  giggle: "It giggles!",
  spin: "It spins round and round!",
  poke: "Give it a little poke",
  shelf: "Creature shelf",
  remove: "Take off the shelf",
  noneEars: "No ears",
  noneWings: "No wings",
  noneTail: "No tail",
} as const;

/** Barnaby's reactions to unusual creature choices (design §6.14). */
export const CREATURE_REACTIONS: Readonly<Record<string, string>> = {
  "eyes:three": "Three eyes! Marvellous!",
  "eyes:one": "One big eye! How curious!",
  "eyes:sparkly": "Sparkly eyes! It must be very clever.",
  "body:cloud": "A cloud creature! So soft and fluffy.",
  "body:box": "A square creature! How peculiar!",
  "wings:paper": "Paper wings! It can fold itself up.",
  "tail:fishy": "A fish tail! It must love puddles.",
  "ears:antennae": "Antennae! It can hear the stars.",
};

/** The Colour Alchemy (design §6.15). */
export const ALCHEMY_LINES = {
  story: "Colours are made by blending. Let's mix some magic.",
  bottles: "Colour bottles",
  flasks: "Flasks",
  glass: "Mixing glass",
  parts: "Grey parts to paint",
  empty: "Empty the glass",
  emptyGlass: "The mixing glass is empty.",
  pickBottle: "Pick a bottle to pour in.",
  pickSecond: "Pick a second bottle to mix.",
  paintNow: "Now choose a part to paint.",
  openRound: "Mix any two colours and paint something!",
  hums: "The machine hums happily!",
  whistlePours: "Whistle pours the colour for you. Now paint!",
  swirling: "The colours are swirling…",
} as const;

export const FINALE_CAPTIONS = [
  { atMs: 1000, text: "Everything is waking up." },
  // Design §5.5 puts this at 6.5 s. FinaleLayer gives each caption at least 3 s inside the 8 s
  // cap, so it starts at 5 s, as the Athenaeum and Thornveil moved theirs.
  { atMs: 5000, text: "Thank you, little inventor!" },
] as const;

/** Every fixed line above, for the language scan. */
export const ALL_ATELIER_LINES: readonly string[] = [
  GREETING,
  ...Object.values(ACTIVITY_TEXT).flatMap((a) => Object.values(a)),
  ...Object.values(INVENTION_LINES),
  ...Object.values(INVENTION_REACTIONS),
  ...Object.values(CREATURE_LINES),
  ...Object.values(CREATURE_REACTIONS),
  ...Object.values(ALCHEMY_LINES),
  ...FINALE_CAPTIONS.map((c) => c.text),
];
