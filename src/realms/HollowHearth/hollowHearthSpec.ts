import { lazy } from "react";

import type { ActivityDefinition, RealmSceneSpec } from "@core/realm/types";

import { Tobias } from "./characters/Tobias";
import { HearthEntrance } from "./components/HearthEntrance";
import { HearthEnvironment } from "./components/HearthEnvironment";
import { HearthFinale } from "./components/HearthFinale";
import {
  CURIOSITIES,
  FOCUS_ZOOM,
  HOTSPOT_HIT_DIAMETER,
  HOTSPOTS,
  HEARTH_LIGHTING,
  TOBIAS_AT,
} from "./content/layout";
import {
  ACTIVITY_TEXT,
  FINALE_CAPTIONS,
  GREETING,
  HOST,
} from "./content/lines";
import { HEARTH_PALETTE } from "./content/palette";
import { HEARTH_ENTRY_MAX_MS } from "./entrance";
import { hollowHearthConfig } from "./realm.config";

type HearthActivity = keyof typeof ACTIVITY_TEXT;

/** The reveal each activity triggers (design §5.6 restoration table). */
const REVEAL: Record<HearthActivity, string> = {
  "what-are-they-feeling": "reveal-bakery",
  "walk-in-their-shoes": "reveal-houses",
  "kindness-choice": "reveal-fountain",
};

function define(id: HearthActivity): ActivityDefinition {
  const text = ACTIVITY_TEXT[id];
  return {
    id,
    realmId: "hollow-hearth",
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

export const HEARTH_ACTIVITIES: readonly ActivityDefinition[] = [
  define("what-are-they-feeling"),
  define("walk-in-their-shoes"),
  define("kindness-choice"),
];

/**
 * The Hollow Hearth (design §5.6). Its entry is "The Awakening Lanterns" on every entry, so the
 * shell's entry cap is raised for this realm only (HH1, the 14 s cinematic plus 1 s). One ambience bed plays (design 9.1),
 * the village wind, so no fireplace sound plays under the outdoor entrance.
 */
export const hollowHearthSpec: RealmSceneSpec = {
  config: hollowHearthConfig,
  activities: HEARTH_ACTIVITIES,
  characterName: HOST,
  characterAt: TOBIAS_AT,
  greeting: GREETING,
  Environment: HearthEnvironment,
  Character: Tobias,
  Transition: HearthEntrance,
  Finale: HearthFinale,
  finaleCaptions: FINALE_CAPTIONS,
  views: {
    "what-are-they-feeling": lazy(
      () => import("./challenges/WhatAreTheyFeeling/WhatAreTheyFeeling"),
    ),
    "walk-in-their-shoes": lazy(
      () => import("./challenges/WalkInTheirShoes/WalkInTheirShoes"),
    ),
    "kindness-choice": lazy(
      () => import("./challenges/KindnessChoice/KindnessChoice"),
    ),
  },
  lighting: HEARTH_LIGHTING,
  palette: HEARTH_PALETTE,
  discoverables: CURIOSITIES,
  successGlyph: "flame",
  entryMaxMs: HEARTH_ENTRY_MAX_MS,
};
