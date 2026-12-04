// Every child-facing line of the Thornveil Conservatory (design §5.4, §6.10–6.12, §7.4).
// 12 words or fewer, positive first, none of the forbidden words, and never a hint of how many
// activities wake the finale (REQ-R02-11). The tests scan this file. The science itself lives in
// science.ts. Content is unreviewed until an educator checks it (REQ-R19).

/** The keeper (design §7.4, provisional name D7). */
export const KEEPER = "Madame Wisteria Thorne";

/** The approved greeting (design §7.4). */
export const GREETING = "Welcome to my garden. The moonflower is sleepy.";

/** Fennel, the keeper's seedling friend in a teacup (design §7.4, provisional name D7). */
export const FENNEL = "Fennel";

/**
 * The three destinations carry the approved activity ids (design §3.5, amendment T1): the Ancient
 * Seed Vault holds the moonflower's seed, the Whispering Pond is the habitats' home, and the
 * Curious Plant Laboratory has the lamp for the shadow work.
 */
export const ACTIVITY_TEXT = {
  "grow-the-moonflower": {
    title: "Grow the Moonflower",
    place: "The Ancient Seed Vault",
    hook: "A sleeping seed waits. What does it need?",
    instruction: "Let’s find out what the moonflower needs.",
    hotspot: "Grow the Moonflower: the Ancient Seed Vault",
    reveal: "The seed vault is glowing!",
  },
  "perfect-habitat": {
    title: "The Perfect Habitat",
    place: "The Whispering Pond",
    hook: "Help each creature find a home that suits it.",
    instruction: "Each creature has a place that suits it.",
    hotspot: "The Perfect Habitat: the Whispering Pond",
    reveal: "Little creatures have come home to the pond!",
  },
  "shadow-experiment": {
    title: "The Shadow Experiment",
    place: "The Curious Plant Laboratory",
    hook: "Discover what makes a shadow grow and shrink.",
    instruction: "Shadows are shy. Let’s see what makes them grow.",
    hotspot: "The Shadow Experiment: the Curious Plant Laboratory",
    reveal: "The laboratory lamp is shining!",
  },
} as const;

/** Grow the Moonflower (design §6.10). */
export const MOONFLOWER_LINES = {
  promptSoil: "Which ground will help the seed grow?",
  promptWater: "How much water does the sprout need?",
  promptLight: "Turn the mirror to bring moonlight to the leaves.",
  promptCare: "One need is dim. What is the moonflower missing?",
  notHappy: "It’s not happy here. Let’s try another.",
  careLook: "It has plenty of that. Look for the dim one.",
  grounds: "Grounds to try",
  amounts: "Ways to water",
  cares: "Ways to care",
  needs: "What the moonflower needs",
  mirrorLeft: "Turn the mirror left",
  mirrorRight: "Turn the mirror right",
  beamOnLeaves: "The moonbeam reaches the leaves!",
  beamMissed: "The moonbeam shines beside the leaves.",
} as const;

/** What the moonflower looks like at each of its five growth states, for the live region. */
export const PLANT_STATES = [
  "A sleeping seed waits in the soil.",
  "The moonflower has a tiny sprout.",
  "The moonflower has two leaves.",
  "The moonflower is tall and leaning toward the light.",
  "The moonflower has a glowing bud.",
] as const;

/** The Perfect Habitat (design §6.11). */
export const HABITAT_LINES = {
  leaves: "Rustling leaves",
  rustle: "Rustling leaf",
  domes: "Habitats",
  stone: "Stepping stone",
  notQuite: "Hmm, this isn’t quite right.",
  tapLeaf: "Tap a rustling leaf to find who is hiding.",
  allHome: "Everyone is home!",
} as const;

/** A creature comes out from its leaf onto the stepping stone. */
export function outComes(name: string): string {
  return `Out comes the ${name.toLowerCase()}!`;
}

/** The Shadow Experiment (design §6.12). */
export const SHADOW_LINES = {
  almostCloser: "Almost! Slide it a little closer.",
  almostFarther: "Almost! Slide it a little closer to the wall.",
  almostShape: "Almost! Try another object or turn it.",
  almostLamp: "Almost! Try moving the lamp.",
  bigger: "The shadow is bigger than the outline.",
  smaller: "The shadow is smaller than the outline.",
  otherShape: "The shadow is a different shape from the outline.",
  otherPlace: "The shadow is not on the outline yet.",
  match: "The shadow fills the outline!",
  promptSize: "Slide the object until its shadow fills the outline.",
  promptShape: "Choose and turn an object to match the outline.",
  promptPlace: "Move the lamp and the object to fill the outline.",
  check: "Check the shadow",
  towardLamp: "Slide toward the lamp",
  towardWall: "Slide toward the wall",
  turn: "Turn the object",
  lampUp: "Raise the lamp",
  lampDown: "Lower the lamp",
  shelf: "Shelf of objects",
  notebook: "Notebook",
  rail: "Rail",
} as const;

export const FINALE_CAPTIONS = [
  { atMs: 1000, text: "The moonflower is blooming." },
  // Design §5.4 puts this at 7.5 s. FinaleLayer gives each caption at least 3 s inside the 8 s
  // cap, so it starts at 5 s, as the Athenaeum moved its 7 s caption to 5 s.
  { atMs: 5000, text: "Thank you, little scientist!" },
] as const;

/** Every line above, for the language scan. */
export const ALL_THORNVEIL_LINES: readonly string[] = [
  GREETING,
  ...Object.values(ACTIVITY_TEXT).flatMap((a) => Object.values(a)),
  ...Object.values(MOONFLOWER_LINES),
  ...PLANT_STATES,
  ...Object.values(HABITAT_LINES),
  outComes("Polar bear"),
  ...Object.values(SHADOW_LINES),
  ...FINALE_CAPTIONS.map((c) => c.text),
];
