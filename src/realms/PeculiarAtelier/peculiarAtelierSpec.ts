import { lazy } from "react";

import type { ActivityDefinition, RealmSceneSpec } from "@core/realm/types";

import { BarnabyFizzwick } from "./characters/BarnabyFizzwick";
import { AtelierEntrance } from "./components/AtelierEntrance";
import { AtelierEnvironment } from "./components/AtelierEnvironment";
import { AtelierFinale } from "./components/AtelierFinale";
import { ATELIER_LIGHTING, CURIOSITIES, FOCUS_ZOOM, HOTSPOT_HIT_DIAMETER, HOTSPOTS, KEEPER_AT } from "./content/layout";
import { ACTIVITY_TEXT, FINALE_CAPTIONS, GREETING, KEEPER } from "./content/lines";
import { ATELIER_PALETTE } from "./content/palette";
import { ATELIER_ENTRY_MAX_MS } from "./entrance/entranceTimeline";
import { peculiarAtelierConfig } from "./realm.config";

type AtelierActivity = keyof typeof ACTIVITY_TEXT;

/** The reveal each activity triggers (design §5.5 restoration table). */
const REVEAL: Record<AtelierActivity, string> = {
  "impossible-invention": "reveal-invention",
  "peculiar-creature": "reveal-creature",
  "colour-alchemy": "reveal-colour",
};

function define(id: AtelierActivity): ActivityDefinition {
  const text = ACTIVITY_TEXT[id];
  return {
    id,
    realmId: "peculiar-atelier",
    title: text.title,
    hook: text.hook,
    instruction: text.instruction,
    requiredRounds: 4,
    hotspot: { ...HOTSPOTS[id], diameter: HOTSPOT_HIT_DIAMETER, label: text.hotspot },
    focus: { ...HOTSPOTS[id], zoom: FOCUS_ZOOM },
    revealId: REVEAL[id],
    revealCaption: text.reveal,
  };
}

export const ATELIER_ACTIVITIES: readonly ActivityDefinition[] = [
  define("impossible-invention"),
  define("peculiar-creature"),
  define("colour-alchemy"),
];

/**
 * The Peculiar Atelier (design §5.5, amendment PA1). The first entry is "The Living Brushes"
 * (AtelierEntrance), so the shell's entry cap is raised for this realm, as for the Crypt and
 * Thornveil; repeat entries play "The invention activates". One ambience bed plays (design 9.1).
 */
export const peculiarAtelierSpec: RealmSceneSpec = {
  config: peculiarAtelierConfig,
  activities: ATELIER_ACTIVITIES,
  characterName: KEEPER,
  characterAt: KEEPER_AT,
  greeting: GREETING,
  Environment: AtelierEnvironment,
  Character: BarnabyFizzwick,
  Transition: AtelierEntrance,
  Finale: AtelierFinale,
  finaleCaptions: FINALE_CAPTIONS,
  views: {
    "impossible-invention": lazy(() => import("./challenges/ImpossibleInvention/ImpossibleInvention")),
    "peculiar-creature": lazy(() => import("./challenges/PeculiarCreature/PeculiarCreature")),
    "colour-alchemy": lazy(() => import("./challenges/ColourAlchemy/ColourAlchemy")),
  },
  lighting: ATELIER_LIGHTING,
  palette: ATELIER_PALETTE,
  discoverables: CURIOSITIES,
  successGlyph: "star",
  entryMaxMs: ATELIER_ENTRY_MAX_MS,
};
