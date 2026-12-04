import { brushesFor } from "./brushes";
import { paintFor } from "./paint";

/**
 * The largest number of animated elements the entrance draws (design §5.5.1: at most 40 in full
 * detail, 20 in lite). Each full-detail brush animates as three parts (its body and two bristle
 * groups); in lite the bristles do not twitch. A drip is its run and its bead. The doorway
 * group is the veil, the haze, the glow, the dissolving panel and the camera.
 */
export const DOORWAY_ANIMATED = 5;

export function animatedElements(lite: boolean): number {
  const brushes = brushesFor(lite).length * (lite ? 1 : 3);
  const { strokes, splats, drips } = paintFor(lite);
  return brushes + strokes.length + splats.length + drips.length * 2 + DOORWAY_ANIMATED;
}
