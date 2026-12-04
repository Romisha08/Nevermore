import { lazy } from "react";
import type { ActivityDefinition, RealmSceneSpec } from "@core/realm/types";
import { TickTock } from "./characters/TickTock";
import { CRYPT_ENTRY_MAX_MS, CryptEntrance } from "./components/CryptEntrance";
import { CryptEnvironment } from "./components/CryptEnvironment";
import { CryptFinale } from "./components/CryptFinale";
import { ReplayEntrance } from "./components/ReplayEntrance";
import {
  CRYPT_LIGHTING,
  CURIOSITIES,
  FOCUS_ZOOM,
  HOTSPOTS,
  HOTSPOT_HIT_DIAMETER,
  TICK_TOCK_AT,
} from "./content/layout";
import {
  ACTIVITY_TEXT,
  FINALE_CAPTIONS,
  GREETING,
  TICK_TOCK,
} from "./content/lines";
import { CRYPT_PALETTE } from "./content/palette";
import { clockworkCryptConfig } from "./realm.config";

type CryptActivity = keyof typeof ACTIVITY_TEXT;

/** The reveal each activity triggers (design §5.3 restoration table). */
const REVEAL: Record<CryptActivity, string> = {
  "repair-the-gears": "reveal-machine",
  "number-bridge": "reveal-bridge",
  "balancing-machine": "reveal-pendulum",
};

function define(id: CryptActivity): ActivityDefinition {
  const text = ACTIVITY_TEXT[id];
  return {
    id,
    realmId: "clockwork-crypt",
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

export const CRYPT_ACTIVITIES: readonly ActivityDefinition[] = [
  define("repair-the-gears"),
  define("number-bridge"),
  define("balancing-machine"),
];

/**
 * The Clockwork Crypt (design §5.3, amendment A8). Two ambience layers and no third (design 9.1).
 * The entry is the first-entry cinematic or "Through the clockwork" (CryptEntrance), so the
 * shell's entry cap is raised for the Crypt only (REQ-R13-08).
 */
export const clockworkCryptSpec: RealmSceneSpec = {
  config: clockworkCryptConfig,
  activities: CRYPT_ACTIVITIES,
  characterName: TICK_TOCK,
  characterAt: TICK_TOCK_AT,
  greeting: GREETING,
  Environment: CryptEnvironment,
  Character: TickTock,
  Transition: CryptEntrance,
  Finale: CryptFinale,
  finaleCaptions: FINALE_CAPTIONS,
  views: {
    "repair-the-gears": lazy(
      () => import("./challenges/RepairTheGears/RepairTheGears"),
    ),
    "number-bridge": lazy(
      () => import("./challenges/NumberBridge/NumberBridge"),
    ),
    "balancing-machine": lazy(
      () => import("./challenges/BalancingMachine/BalancingMachine"),
    ),
  },
  lighting: CRYPT_LIGHTING,
  palette: CRYPT_PALETTE,
  discoverables: CURIOSITIES,
  successGlyph: "star",
  entryMaxMs: CRYPT_ENTRY_MAX_MS,
  ToolbarExtra: ReplayEntrance,
};
