import type { ContentItem, ContentPool } from '@core/realm/contentPicker'

import type { AnimalId, HabitatId } from '../../content/science'

// The Perfect Habitat sets (design §6.11). Tier 1: two animals with clear fits (fish, bird, frog,
// polar bear, penguin), so a tier-1 frog never sees the meadow. Tier 2: three animals (bee,
// rabbit, duck, owl, camel). Tier 3: four animals that suit more than one habitat (seal on ice or
// in water, frog by water or in the meadow, squirrel, heron, ant). Six sets per tier; every animal
// has at least one suitable dome. Facts are in science.ts and await an educator (REQ-R19).

export interface HabitatSet extends ContentItem {
  /** In the order their leaves rustle. */
  animals: readonly AnimalId[]
  /** The domes in a row, left to right (3 or 4). */
  domes: readonly HabitatId[]
}

export const HABITAT_SETS: ContentPool<HabitatSet> = {
  1: [
    { id: 'h1-a', animals: ['fish', 'bird'], domes: ['water', 'treetop', 'dune'] },
    { id: 'h1-b', animals: ['frog', 'polar-bear'], domes: ['ice', 'water', 'treetop'] },
    { id: 'h1-c', animals: ['penguin', 'fish'], domes: ['dune', 'ice', 'water'] },
    { id: 'h1-d', animals: ['bird', 'polar-bear'], domes: ['treetop', 'water', 'ice'] },
    { id: 'h1-e', animals: ['frog', 'bird'], domes: ['ice', 'treetop', 'water'] },
    { id: 'h1-f', animals: ['penguin', 'bird'], domes: ['treetop', 'dune', 'ice'] },
  ],
  2: [
    { id: 'h2-a', animals: ['bee', 'duck', 'camel'], domes: ['meadow', 'water', 'dune'] },
    { id: 'h2-b', animals: ['rabbit', 'owl', 'duck'], domes: ['water', 'burrow', 'treetop'] },
    { id: 'h2-c', animals: ['camel', 'bee', 'owl'], domes: ['treetop', 'dune', 'meadow'] },
    { id: 'h2-d', animals: ['duck', 'rabbit', 'bee'], domes: ['burrow', 'water', 'meadow', 'dune'] },
    { id: 'h2-e', animals: ['owl', 'camel', 'rabbit'], domes: ['dune', 'treetop', 'burrow'] },
    { id: 'h2-f', animals: ['bee', 'owl', 'duck'], domes: ['ice', 'meadow', 'water', 'treetop'] },
  ],
  3: [
    { id: 'h3-a', animals: ['seal', 'frog', 'squirrel', 'heron'], domes: ['water', 'ice', 'meadow', 'treetop'] },
    { id: 'h3-b', animals: ['frog', 'ant', 'seal', 'squirrel'], domes: ['meadow', 'treetop', 'water', 'ice'] },
    { id: 'h3-c', animals: ['heron', 'ant', 'squirrel', 'seal'], domes: ['burrow', 'water', 'ice', 'treetop'] },
    { id: 'h3-d', animals: ['ant', 'frog', 'heron', 'squirrel'], domes: ['treetop', 'burrow', 'meadow', 'water'] },
    { id: 'h3-e', animals: ['squirrel', 'seal', 'ant', 'frog'], domes: ['ice', 'meadow', 'water', 'treetop'] },
    { id: 'h3-f', animals: ['heron', 'seal', 'frog', 'ant'], domes: ['water', 'burrow', 'ice', 'meadow'] },
  ],
}
