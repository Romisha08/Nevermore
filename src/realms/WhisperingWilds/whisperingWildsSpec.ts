import { lazy } from "react";

import type { ActivityDefinition, RealmSceneSpec } from "@core/realm/types";

import { Salem } from "./characters/Salem";
import { FirefliesGather } from "./components/FirefliesGather";
import { WildsEnvironment } from "./components/WildsEnvironment";
import { WildsFinale } from "./components/WildsFinale";
import {
  CURIOSITIES,
  HOTSPOTS,
  LOCATION_FOCUS,
  SALEM_AT,
  WILDS_LIGHTING,
} from "./content/layout";
import {
  ACTIVITY_TEXT,
  FINALE_CAPTIONS,
  GREETING,
  SALEM,
} from "./content/lines";
import { WILDS_PALETTE } from "./content/palette";
import { whisperingWildsConfig } from "./realm.config";

type WildsActivity = keyof typeof ACTIVITY_TEXT;

const REVEAL: Record<WildsActivity, string> = {
  "lost-forest-paths": "reveal-paths",
  "firefly-sequence": "reveal-fireflies",
  "ancient-tree-riddles": "reveal-riddles",
};

function define(id: WildsActivity): ActivityDefinition {
  const text = ACTIVITY_TEXT[id];
  const at = HOTSPOTS[id];
  return {
    id,
    realmId: "whispering-wilds",
    title: text.title,
    hook: text.hook,
    instruction: text.instruction,
    requiredRounds: 4,
    hotspot: { ...at, label: text.hotspot },
    focus: LOCATION_FOCUS,
    revealId: REVEAL[id],
    revealCaption: text.reveal,
  };
}

export const WILDS_ACTIVITIES: readonly ActivityDefinition[] = [
  define("lost-forest-paths"),
  define("firefly-sequence"),
  define("ancient-tree-riddles"),
];

/**
 * The Whispering Wilds (design §5.1). The optional third ambience layer
 * (golden chimes) is not added: it needs a listening test first (task 2.10),
 * so `restoredAmbience` stays unset and the realm keeps two layers.
 */
export const whisperingWildsSpec: RealmSceneSpec = {
  config: whisperingWildsConfig,
  activities: WILDS_ACTIVITIES,
  characterName: SALEM,
  characterAt: SALEM_AT,
  greeting: GREETING,
  Environment: WildsEnvironment,
  Character: Salem,
  Transition: FirefliesGather,
  Finale: WildsFinale,
  finaleCaptions: FINALE_CAPTIONS,
  views: {
    "lost-forest-paths": lazy(
      () => import("./challenges/LostForestPaths/LostForestPaths"),
    ),
    "firefly-sequence": lazy(
      () => import("./challenges/FireflySequence/FireflySequence"),
    ),
    "ancient-tree-riddles": lazy(
      () => import("./challenges/AncientTreeRiddles/AncientTreeRiddles"),
    ),
  },
  lighting: WILDS_LIGHTING,
  palette: WILDS_PALETTE,
  discoverables: CURIOSITIES,
  successGlyph: "leaf",
};
