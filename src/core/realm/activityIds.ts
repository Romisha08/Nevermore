import type { RealmId } from '@core/types/realm'

/** The 18 activity ids (design §3.5). Each is also a `challengesCompleted` entry. */
export const ACTIVITY_IDS = {
  'whispering-wilds': ['lost-forest-paths', 'firefly-sequence', 'ancient-tree-riddles'],
  'midnight-athenaeum': ['letter-hunt', 'words-come-alive', 'broken-storybook'],
  'clockwork-crypt': ['repair-the-gears', 'number-bridge', 'balancing-machine'],
  'thornveil-conservatory': ['grow-the-moonflower', 'perfect-habitat', 'shadow-experiment'],
  'peculiar-atelier': ['impossible-invention', 'peculiar-creature', 'colour-alchemy'],
  'hollow-hearth': ['what-are-they-feeling', 'walk-in-their-shoes', 'kindness-choice'],
} as const satisfies Record<RealmId, readonly [string, string, string]>

export type ActivityId = (typeof ACTIVITY_IDS)[RealmId][number]

export function isActivityOf(realmId: RealmId, id: string): boolean {
  return (ACTIVITY_IDS[realmId] as readonly string[]).includes(id)
}
