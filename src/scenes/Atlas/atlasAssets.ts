import type { RealmId } from "@core/types/realm";

import cryptEmblem from "@assets/realms/clockwork-crypt.svg";
import hearthEmblem from "@assets/realms/hollow-hearth.svg";
import athenaeumEmblem from "@assets/realms/midnight-athenaeum.svg";
import atelierEmblem from "@assets/realms/peculiar-atelier.svg";
import thornveilEmblem from "@assets/realms/thornveil-conservatory.svg";
import wildsEmblem from "@assets/realms/whispering-wilds.svg";
import bridges from "@assets/scenes/atlas/bridges.svg";
import castleIsland from "@assets/scenes/atlas/castle/island.svg";
import castleLights from "@assets/scenes/atlas/castle/lights.svg";
import isletLights from "@assets/scenes/atlas/details/lights.svg";
import islets from "@assets/scenes/atlas/details/islets.svg";
import lamp from "@assets/scenes/atlas/details/lamp.svg";
import shipA from "@assets/scenes/atlas/details/ship-a.svg";
import shipB from "@assets/scenes/atlas/details/ship-b.svg";
import fog from "@assets/scenes/atlas/fog.svg";
import cryptGlow from "@assets/scenes/atlas/kingdoms/clockwork-crypt/glow.svg";
import cryptLand from "@assets/scenes/atlas/kingdoms/clockwork-crypt/land.svg";
import cryptLights from "@assets/scenes/atlas/kingdoms/clockwork-crypt/lights.svg";
import cryptMist from "@assets/scenes/atlas/kingdoms/clockwork-crypt/mist.svg";
import gear from "@assets/scenes/atlas/kingdoms/clockwork-crypt/sprites/gear.svg";
import steam from "@assets/scenes/atlas/kingdoms/clockwork-crypt/sprites/steam.svg";
import hearthGlow from "@assets/scenes/atlas/kingdoms/hollow-hearth/glow.svg";
import hearthLand from "@assets/scenes/atlas/kingdoms/hollow-hearth/land.svg";
import hearthLights from "@assets/scenes/atlas/kingdoms/hollow-hearth/lights.svg";
import hearthMist from "@assets/scenes/atlas/kingdoms/hollow-hearth/mist.svg";
import boat from "@assets/scenes/atlas/kingdoms/hollow-hearth/sprites/boat.svg";
import smoke from "@assets/scenes/atlas/kingdoms/hollow-hearth/sprites/smoke.svg";
import athenaeumGlow from "@assets/scenes/atlas/kingdoms/midnight-athenaeum/glow.svg";
import athenaeumLand from "@assets/scenes/atlas/kingdoms/midnight-athenaeum/land.svg";
import athenaeumLights from "@assets/scenes/atlas/kingdoms/midnight-athenaeum/lights.svg";
import athenaeumMist from "@assets/scenes/atlas/kingdoms/midnight-athenaeum/mist.svg";
import page from "@assets/scenes/atlas/kingdoms/midnight-athenaeum/sprites/page.svg";
import atelierGlow from "@assets/scenes/atlas/kingdoms/peculiar-atelier/glow.svg";
import atelierLand from "@assets/scenes/atlas/kingdoms/peculiar-atelier/land.svg";
import atelierLights from "@assets/scenes/atlas/kingdoms/peculiar-atelier/lights.svg";
import atelierMist from "@assets/scenes/atlas/kingdoms/peculiar-atelier/mist.svg";
import balloon from "@assets/scenes/atlas/kingdoms/peculiar-atelier/sprites/balloon.svg";
import vane from "@assets/scenes/atlas/kingdoms/peculiar-atelier/sprites/vane.svg";
import thornveilGlow from "@assets/scenes/atlas/kingdoms/thornveil-conservatory/glow.svg";
import thornveilLand from "@assets/scenes/atlas/kingdoms/thornveil-conservatory/land.svg";
import thornveilLights from "@assets/scenes/atlas/kingdoms/thornveil-conservatory/lights.svg";
import thornveilMist from "@assets/scenes/atlas/kingdoms/thornveil-conservatory/mist.svg";
import petal from "@assets/scenes/atlas/kingdoms/thornveil-conservatory/sprites/petal.svg";
import wildsGlow from "@assets/scenes/atlas/kingdoms/whispering-wilds/glow.svg";
import wildsLand from "@assets/scenes/atlas/kingdoms/whispering-wilds/land.svg";
import wildsLights from "@assets/scenes/atlas/kingdoms/whispering-wilds/lights.svg";
import wildsMist from "@assets/scenes/atlas/kingdoms/whispering-wilds/mist.svg";
import spore from "@assets/scenes/atlas/kingdoms/whispering-wilds/sprites/spore.svg";
import roads from "@assets/scenes/atlas/roads.svg";
import seaShimmer from "@assets/scenes/atlas/sea-shimmer.svg";

import type { SpriteKind } from "./atlasLayout";

// ═══════════════════════════════════════════════════════════════════════════
// Every Atlas art file, imported explicitly (design §7.1, §7.3). Final art
// replaces a file at the same path; only a changed extension (SVG to WebP)
// needs its import line here updated. Placement lives in atlasLayout.ts.
// ═══════════════════════════════════════════════════════════════════════════

/** The four state layers of one kingdom, each a 640 × 640 box (design §6). */
export interface KingdomArtSet {
  land: string;
  glow: string;
  mist: string;
  lights: string;
}

export const KINGDOM_ART: Record<RealmId, KingdomArtSet> = {
  "whispering-wilds": {
    land: wildsLand,
    glow: wildsGlow,
    mist: wildsMist,
    lights: wildsLights,
  },
  "midnight-athenaeum": {
    land: athenaeumLand,
    glow: athenaeumGlow,
    mist: athenaeumMist,
    lights: athenaeumLights,
  },
  "clockwork-crypt": {
    land: cryptLand,
    glow: cryptGlow,
    mist: cryptMist,
    lights: cryptLights,
  },
  "thornveil-conservatory": {
    land: thornveilLand,
    glow: thornveilGlow,
    mist: thornveilMist,
    lights: thornveilLights,
  },
  "peculiar-atelier": {
    land: atelierLand,
    glow: atelierGlow,
    mist: atelierMist,
    lights: atelierLights,
  },
  "hollow-hearth": {
    land: hearthLand,
    glow: hearthGlow,
    mist: hearthMist,
    lights: hearthLights,
  },
};

/** One reusable file per sprite kind (design §7.3: one gear.svg serves both gears). */
export const SPRITE_ART: Record<SpriteKind, string> = {
  spore,
  page,
  gear,
  steam,
  petal,
  vane,
  balloon,
  smoke,
  boat,
  lamp,
  "ship-a": shipA,
  "ship-b": shipB,
};

/** The castle island and its window layer, each a 560 × 560 box. */
export const CASTLE_ART = {
  island: castleIsland,
  lights: castleLights,
} as const;

/** Full-world (2200 × 2200) layers and shared surfaces. */
export const WORLD_ART = {
  roads,
  bridges,
  islets,
  isletLights,
  fog,
  seaShimmer,
} as const;

export { FRAME_ART } from "./frameAssets";

/**
 * Each realm's existing placeholder icon (src/assets/realms/<id>.svg). Shown at
 * a kingdom's position until its land art has loaded (design §7.4 step 4).
 */
export const REALM_EMBLEMS: Record<RealmId, string> = {
  "whispering-wilds": wildsEmblem,
  "midnight-athenaeum": athenaeumEmblem,
  "clockwork-crypt": cryptEmblem,
  "thornveil-conservatory": thornveilEmblem,
  "peculiar-atelier": atelierEmblem,
  "hollow-hearth": hearthEmblem,
};
