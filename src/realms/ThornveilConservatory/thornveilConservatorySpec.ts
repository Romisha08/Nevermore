import { lazy } from "react";

import type { ActivityDefinition, RealmSceneSpec } from "@core/realm/types";

import { WisteriaThorne } from "./characters/WisteriaThorne";
import { ThornveilEntrance } from "./components/ThornveilEntrance";
import { ThornveilEnvironment } from "./components/ThornveilEnvironment";
import { ThornveilFinale } from "./components/ThornveilFinale";
import {
  CURIOSITIES,
  FOCUS_ZOOM,
  HOTSPOT_HIT_DIAMETER,
  HOTSPOTS,
  KEEPER_AT,
  THORNVEIL_LIGHTING,
} from "./content/layout";
import {
  ACTIVITY_TEXT,
  FINALE_CAPTIONS,
  GREETING,
  KEEPER,
} from "./content/lines";
import { THORNVEIL_PALETTE } from "./content/palette";
import { THORNVEIL_ENTRY_MAX_MS } from "./entrance";
import { thornveilConservatoryConfig } from "./realm.config";

type ThornveilActivity = keyof typeof ACTIVITY_TEXT;

/** The reveal each activity triggers (design §5.4 restoration table). */
const REVEAL: Record<ThornveilActivity, string> = {
  "grow-the-moonflower": "reveal-vault",
  "perfect-habitat": "reveal-pond",
  "shadow-experiment": "reveal-lab",
};

function define(id: ThornveilActivity): ActivityDefinition {
  const text = ACTIVITY_TEXT[id];
  return {
    id,
    realmId: "thornveil-conservatory",
    title: text.title,
    hook: text.hook,
    instruction: text.instruction,
    requiredRounds: 4,
    hotspot: {
      ...HOTSPOTS[id],
      diameter: HOTSPOT_HIT_DIAMETER,
      label: text.hotspot,
    },
    focus: { ...HOTSPOTS[id], zoom: FOCUS_ZOOM },
    revealId: REVEAL[id],
    revealCaption: text.reveal,
  };
}

export const THORNVEIL_ACTIVITIES: readonly ActivityDefinition[] = [
  define("grow-the-moonflower"),
  define("perfect-habitat"),
  define("shadow-experiment"),
];

/**
 * The Thornveil Conservatory (design §5.4, amendment T1). The entry is the gate cinematic
 * (ThornveilEntrance), so the shell's entry cap is raised for this realm, as for the Crypt. One
 * ambience bed plays (design 9.1); the restored layer is not added (it needs a listening test).
 */
export const thornveilConservatorySpec: RealmSceneSpec = {
  config: thornveilConservatoryConfig,
  activities: THORNVEIL_ACTIVITIES,
  characterName: KEEPER,
  characterAt: KEEPER_AT,
  greeting: GREETING,
  Environment: ThornveilEnvironment,
  Character: WisteriaThorne,
  Transition: ThornveilEntrance,
  Finale: ThornveilFinale,
  finaleCaptions: FINALE_CAPTIONS,
  views: {
    "grow-the-moonflower": lazy(
      () => import("./challenges/GrowTheMoonflower/GrowTheMoonflower"),
    ),
    "perfect-habitat": lazy(
      () => import("./challenges/PerfectHabitat/PerfectHabitat"),
    ),
    "shadow-experiment": lazy(
      () => import("./challenges/ShadowExperiment/ShadowExperiment"),
    ),
  },
  lighting: THORNVEIL_LIGHTING,
  palette: THORNVEIL_PALETTE,
  discoverables: CURIOSITIES,
  successGlyph: "leaf",
  entryMaxMs: THORNVEIL_ENTRY_MAX_MS,
};
