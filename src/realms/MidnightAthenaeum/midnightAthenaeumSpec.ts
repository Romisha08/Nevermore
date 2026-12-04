import { lazy } from "react";

import type { ActivityDefinition, RealmSceneSpec } from "@core/realm/types";

import { ProfessorQuill } from "./characters/ProfessorQuill";
import { AthenaeumEnvironment } from "./components/AthenaeumEnvironment";
import { AthenaeumFinale } from "./components/AthenaeumFinale";
import { BookOpens } from "./components/BookOpens";
import {
  ATH_LIGHTING,
  BOOK_HIT_DIAMETER,
  CURIOSITIES,
  HOTSPOTS,
  LOCATION_FOCUS,
  QUILL_AT,
} from "./content/layout";
import {
  ACTIVITY_TEXT,
  FINALE_CAPTIONS,
  GREETING,
  QUILL,
} from "./content/lines";
import { ATH_PALETTE } from "./content/palette";
import { midnightAthenaeumConfig } from "./realm.config";

type AthActivity = keyof typeof ACTIVITY_TEXT;

const REVEAL: Record<AthActivity, string> = {
  "letter-hunt": "reveal-shelves",
  "words-come-alive": "reveal-creatures",
  "broken-storybook": "reveal-storybook",
};

function define(id: AthActivity): ActivityDefinition {
  const text = ACTIVITY_TEXT[id];
  return {
    id,
    realmId: "midnight-athenaeum",
    title: text.title,
    hook: text.hook,
    instruction: text.instruction,
    requiredRounds: 4,
    hotspot: {
      ...HOTSPOTS[id],
      diameter: BOOK_HIT_DIAMETER,
      label: text.hotspot,
    },
    focus: LOCATION_FOCUS,
    revealId: REVEAL[id],
    revealCaption: text.reveal,
  };
}

export const ATH_ACTIVITIES: readonly ActivityDefinition[] = [
  define("letter-hunt"),
  define("words-come-alive"),
  define("broken-storybook"),
];

/** The Midnight Athenaeum (design §5.2). One quiet ambience bed and no third layer (design 9.1). */
export const midnightAthenaeumSpec: RealmSceneSpec = {
  config: midnightAthenaeumConfig,
  activities: ATH_ACTIVITIES,
  characterName: QUILL,
  characterAt: QUILL_AT,
  greeting: GREETING,
  Environment: AthenaeumEnvironment,
  Character: ProfessorQuill,
  Transition: BookOpens,
  Finale: AthenaeumFinale,
  finaleCaptions: FINALE_CAPTIONS,
  views: {
    "letter-hunt": lazy(() => import("./challenges/LetterHunt/LetterHunt")),
    "words-come-alive": lazy(
      () => import("./challenges/WordsComeAlive/WordsComeAlive"),
    ),
    "broken-storybook": lazy(
      () => import("./challenges/BrokenStorybook/BrokenStorybook"),
    ),
  },
  lighting: ATH_LIGHTING,
  palette: ATH_PALETTE,
  discoverables: CURIOSITIES,
  successGlyph: "star",
};
