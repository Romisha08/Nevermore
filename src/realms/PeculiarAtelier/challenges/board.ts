import type { CSSProperties } from "react";

import { HUB_INK as I } from "../content/palette";

// Shared styling for the three Atelier close-ups (design §6.13–6.15). Each board is a scene of its
// own workshop place; meaning is always carried by shape, words and position, never by colour.

/** The close-up panel: it scrolls on very short stages instead of overflowing. */
export const BOARD_PANEL =
  "flex max-h-full w-full max-w-5xl flex-col items-center gap-space-3 overflow-y-auto rounded-3xl border-2 px-space-4 py-space-4";

export const boardStyle: CSSProperties = {
  background: `linear-gradient(180deg, ${I.violetDeep} 0%, ${I.plumNight} 60%, ${I.night} 100%)`,
  borderColor: I.copper,
};

/** A scene drawing at the top of a board: wide, and never taller than about half the stage. */
export const SCENE_CLASS =
  "block h-auto min-h-[160px] max-h-[44vh] w-full shrink-0";

/** A choice the child picks: at least 56 px, parchment text on night, a copper ring when held. */
export const CHOICE_CLASS =
  "relative flex min-h-touch-comfortable min-w-touch-comfortable flex-col items-center justify-center gap-space-1 rounded-2xl border-2 px-space-3 py-space-2 font-ui text-body-sm font-semibold text-parchment-light";

export function choiceStyle(
  held: boolean,
  highlight = false,
  dim = false,
): CSSProperties {
  return {
    background: I.night,
    borderColor: held ? I.amberLight : highlight ? I.glow : I.copper,
    boxShadow: held
      ? `0 0 0 4px ${I.copper}`
      : highlight
        ? `0 0 0 3px ${I.glow}`
        : undefined,
    opacity: dim ? 0.45 : 1,
  };
}

/** A row of choices. */
export const ROW_CLASS = "flex flex-wrap justify-center gap-space-2";

/** How long "Show me how" points at the pieces. */
export const DEMO_MS = 2400;

/** How long an invention performs, and a woken creature stretches (design §6.13: 3 s). */
export const PERFORM_MS = 3000;
