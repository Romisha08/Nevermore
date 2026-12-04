// Every science statement in the Thornveil Conservatory (design §6.10–6.12, tasks.md Phase 5
// extra acceptance): what plants need, where animals live, and how shadows behave. The activities
// read their facts only from here, and the tests check that. Simple and true, but NOT yet checked
// by an educator (REQ-R19): keep EDUCATOR_REVIEWED false until that review has actually happened.

export const EDUCATOR_REVIEWED = false

// ─── Grow the Moonflower (§6.10): soil, water, light ───────────────────────────

export type SoilId = 'rich-soil' | 'sand' | 'pebbles' | 'wet-mud' | 'dry-clay' | 'gravel'

export const SOILS: Readonly<Record<SoilId, { name: string; suits: boolean; why: string }>> = {
  'rich-soil': { name: 'Rich dark soil', suits: true, why: 'Rich soil holds water and food for the roots.' },
  sand: { name: 'Sand', suits: false, why: 'Sand lets the water run away too fast.' },
  pebbles: { name: 'Pebbles', suits: false, why: 'Roots cannot grow between hard pebbles.' },
  'wet-mud': { name: 'Wet mud', suits: false, why: 'Wet mud is too soggy for little roots.' },
  'dry-clay': { name: 'Hard dry clay', suits: false, why: 'Dry clay is too hard for roots to push through.' },
  gravel: { name: 'Gravel', suits: false, why: 'Gravel holds too little food for a plant.' },
}

export type WaterId = 'drop' | 'sprinkle' | 'cup' | 'splash' | 'bucket'

export const WATERS: Readonly<Record<WaterId, { name: string; suits: boolean; why: string }>> = {
  drop: { name: 'One tiny drop', suits: false, why: 'One drop is too little to wake the sprout.' },
  sprinkle: { name: 'A sprinkle', suits: false, why: 'A sprinkle is a little too little for the sprout.' },
  cup: { name: 'A cup of water', suits: true, why: 'A cup of water is just right for the sprout.' },
  splash: { name: 'A big splash', suits: false, why: 'A big splash is too much. Roots need some air.' },
  bucket: { name: 'A whole bucket', suits: false, why: 'A whole bucket floods the roots.' },
}

export const LIGHT_FACT = 'Plants need light. Their leaves turn toward it.'

export type NeedId = 'soil' | 'water' | 'light'

export const NEEDS: Readonly<Record<NeedId, { name: string; action: string; restored: string }>> = {
  soil: { name: 'Soil', action: 'Add fresh soil', restored: 'Fresh soil gives the roots food.' },
  water: { name: 'Water', action: 'Give it water', restored: 'A drink of water helps the bud open.' },
  light: { name: 'Light', action: 'Bring it moonlight', restored: 'Light helps the plant make its food.' },
}

// ─── The Perfect Habitat (§6.11): animals and the places that suit them ────────

export type HabitatId = 'water' | 'treetop' | 'meadow' | 'ice' | 'dune' | 'burrow'

/** Each habitat has a shape-coded badge as well as a name (never colour alone). */
export const HABITATS: Readonly<Record<HabitatId, { name: string; badge: 'wave' | 'triangle' | 'flower' | 'snowflake' | 'arc' | 'square' }>> = {
  water: { name: 'Water', badge: 'wave' },
  treetop: { name: 'Treetop', badge: 'triangle' },
  meadow: { name: 'Meadow', badge: 'flower' },
  ice: { name: 'Snowy ice', badge: 'snowflake' },
  dune: { name: 'Sandy dune', badge: 'arc' },
  burrow: { name: 'Burrow', badge: 'square' },
}

export type AnimalId = 'fish' | 'bird' | 'frog' | 'polar-bear' | 'penguin' | 'bee' | 'rabbit' | 'duck' | 'owl' | 'camel' | 'seal' | 'squirrel' | 'heron' | 'ant'

export interface AnimalFact {
  name: string
  /** Every habitat that suits it; an animal with several accepts any of them. */
  habitats: readonly HabitatId[]
  /** Why: shown as the caption when a habitat does not suit, and announced when it does. */
  needs: string
}

export const ANIMALS: Readonly<Record<AnimalId, AnimalFact>> = {
  fish: { name: 'Fish', habitats: ['water'], needs: 'A fish needs water to breathe.' },
  bird: { name: 'Bird', habitats: ['treetop'], needs: 'A bird builds its nest high in a tree.' },
  frog: { name: 'Frog', habitats: ['water', 'meadow'], needs: 'A frog lives by water and in damp grass.' },
  'polar-bear': { name: 'Polar bear', habitats: ['ice'], needs: 'A polar bear lives on cold snow and ice.' },
  penguin: { name: 'Penguin', habitats: ['ice'], needs: 'A penguin lives where it is icy and cold.' },
  bee: { name: 'Bee', habitats: ['meadow'], needs: 'A bee visits the flowers in a meadow.' },
  rabbit: { name: 'Rabbit', habitats: ['burrow', 'meadow'], needs: 'A rabbit digs a burrow and nibbles meadow grass.' },
  duck: { name: 'Duck', habitats: ['water'], needs: 'A duck swims and dabbles in the water.' },
  owl: { name: 'Owl', habitats: ['treetop'], needs: 'An owl rests high in a tall tree.' },
  camel: { name: 'Camel', habitats: ['dune'], needs: 'A camel is at home in hot sandy places.' },
  seal: { name: 'Seal', habitats: ['water', 'ice'], needs: 'A seal swims in water and rests on ice.' },
  squirrel: { name: 'Squirrel', habitats: ['treetop'], needs: 'A squirrel lives up in the trees.' },
  heron: { name: 'Heron', habitats: ['water'], needs: 'A heron wades in shallow water to find food.' },
  ant: { name: 'Ant', habitats: ['burrow', 'meadow'], needs: 'Ants dig tunnels under the meadow grass.' },
}

// ─── The Shadow Experiment (§6.12): what the notebook records ──────────────────

export const SHADOW_FACTS = {
  closer: 'Closer to the light, a bigger shadow.',
  farther: 'Closer to the wall, a smaller shadow.',
  turn: 'Turning the object changes the shadow’s shape.',
  shape: 'A different object makes a different shadow shape.',
  higher: 'A higher lamp makes a shorter shadow.',
  lower: 'A lower lamp makes a longer shadow.',
} as const

/** Every statement above, for the language scan and the "facts live here" test. */
export const ALL_SCIENCE_STATEMENTS: readonly string[] = [
  ...Object.values(SOILS).flatMap((s) => [s.name, s.why]),
  ...Object.values(WATERS).flatMap((w) => [w.name, w.why]),
  LIGHT_FACT,
  ...Object.values(NEEDS).flatMap((n) => [n.name, n.action, n.restored]),
  ...Object.values(HABITATS).map((h) => h.name),
  ...Object.values(ANIMALS).flatMap((a) => [a.name, a.needs]),
  ...Object.values(SHADOW_FACTS),
]
