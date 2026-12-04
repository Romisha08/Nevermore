import compassRose from "@assets/scenes/atlas/frame/compass-rose.svg";
import corner from "@assets/scenes/atlas/frame/corner.svg";
import moon from "@assets/scenes/atlas/frame/moon.svg";

/**
 * Screen-frame pieces, sized in screen pixels (design §9). Kept apart from the
 * world art so the scene shell and its heading load without it (design §7.4).
 */
export const FRAME_ART = { corner, compassRose, moon } as const;
