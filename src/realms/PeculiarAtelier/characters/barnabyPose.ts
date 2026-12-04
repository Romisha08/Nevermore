import type { CharacterPose } from "@core/realm/types";

/** What Barnaby and Whistle do in each pose (design §7.5). Pure, for tests. */
export interface BarnabyPose {
  /** "Notebook and pencil: sketches while thinking." */
  sketching: boolean;
  /** "Glasses slide down when surprised": a lovely surprise when something works. */
  glassesDown: boolean;
  /** "Arms throw up with delight on celebrate." */
  armsUp: boolean;
  /** Points the way on a hint. */
  pointing: boolean;
  /** "Whistle puffs steam on happy (2 puffs)." */
  puffs: 0 | 2;
  /** "Whistle carries parts on hint step 3." */
  whistleCarries: boolean;
}

export function barnabyPose(pose: CharacterPose): BarnabyPose {
  return {
    sketching: pose === "think",
    glassesDown: pose === "happy",
    armsUp: pose === "celebrate",
    pointing: pose === "point",
    puffs: pose === "happy" || pose === "celebrate" ? 2 : 0,
    whistleCarries: pose === "point",
  };
}
