import type { CharacterPose } from '@core/realm/types'

/** What each part of the keeper and Fennel does in a pose (design §7.4), pure for tests. */
export function keeperPose(pose: CharacterPose): { canLifted: boolean; pouring: boolean; fennelLeaves: 'perk' | 'droop'; fennelHop: boolean; headTilt: number } {
  return {
    // "Lifts the can to point"
    canLifted: pose === 'point',
    // "Pours water" when something goes well
    pouring: pose === 'happy' || pose === 'celebrate',
    // Fennel's leaves "droop slightly (sleepy)" at rest and "perk up (curious)" otherwise
    fennelLeaves: pose === 'idle' ? 'droop' : 'perk',
    // Fennel "hops" with joy
    fennelHop: pose === 'happy' || pose === 'celebrate',
    // Both "tilt" while thinking
    headTilt: pose === 'think' ? -8 : 0,
  }
}
