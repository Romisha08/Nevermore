import bannerSvg from "@assets/scenes/realms/clockwork-crypt/sprites/banner.svg";
import brassBirdSvg from "@assets/scenes/realms/clockwork-crypt/sprites/brass-bird.svg";
import clockFaceLitSvg from "@assets/scenes/realms/clockwork-crypt/sprites/clock-face-lit.svg";
import gearSvg from "@assets/scenes/realms/clockwork-crypt/sprites/gear.svg";
import ironworkSvg from "@assets/scenes/realms/clockwork-crypt/sprites/ironwork.svg";
import lampSvg from "@assets/scenes/realms/clockwork-crypt/sprites/lamp.svg";
import numberPlaqueSvg from "@assets/scenes/realms/clockwork-crypt/sprites/number-plaque.svg";
import scaleSvg from "@assets/scenes/realms/clockwork-crypt/sprites/scale.svg";
import stainedGlassSvg from "@assets/scenes/realms/clockwork-crypt/sprites/stained-glass.svg";
import steamValveSvg from "@assets/scenes/realms/clockwork-crypt/sprites/steam-valve.svg";
import waterfallSvg from "@assets/scenes/realms/clockwork-crypt/sprites/waterfall.svg";
import windUpKeySvg from "@assets/scenes/realms/clockwork-crypt/sprites/wind-up-key.svg";
import windowGlowSvg from "@assets/scenes/realms/clockwork-crypt/sprites/window-glow.svg";
import workshopWindowSvg from "@assets/scenes/realms/clockwork-crypt/sprites/workshop-window.svg";
import l0Sky from "@assets/scenes/realms/clockwork-crypt/l0-sky.svg";
import l1Clockhouse from "@assets/scenes/realms/clockwork-crypt/l1-clockhouse.svg";
import l2FarValley from "@assets/scenes/realms/clockwork-crypt/l2-far-valley.svg";
import l3MidValley from "@assets/scenes/realms/clockwork-crypt/l3-mid-valley.svg";
import l4Ledge from "@assets/scenes/realms/clockwork-crypt/l4-ledge.svg";
import l5Bridge from "@assets/scenes/realms/clockwork-crypt/l5-bridge.svg";
import l6Rails from "@assets/scenes/realms/clockwork-crypt/l6-rails.svg";

// The existing Checkpoint 4a vector art (task 4.2b), by manifest file name.
// When a painted WebP is delivered it replaces the layer at the same box (4.2c).

export const LAYER_ART: Readonly<Record<string, string>> = {
  "l0-sky.svg": l0Sky,
  "l1-clockhouse.svg": l1Clockhouse,
  "l2-far-valley.svg": l2FarValley,
  "l3-mid-valley.svg": l3MidValley,
  "l4-ledge.svg": l4Ledge,
  "l5-bridge.svg": l5Bridge,
  "l6-rails.svg": l6Rails,
  // L7 is drawn as two CSS gradients (CryptEnvironment's Vignette); l7-vignette.svg stays the manifest placeholder.
};

export const SPRITE_ART: Readonly<Record<string, string>> = {
  "sprites/banner.svg": bannerSvg,
  "sprites/brass-bird.svg": brassBirdSvg,
  "sprites/clock-face-lit.svg": clockFaceLitSvg,
  "sprites/gear.svg": gearSvg,
  "sprites/ironwork.svg": ironworkSvg,
  "sprites/lamp.svg": lampSvg,
  "sprites/number-plaque.svg": numberPlaqueSvg,
  "sprites/scale.svg": scaleSvg,
  "sprites/stained-glass.svg": stainedGlassSvg,
  "sprites/steam-valve.svg": steamValveSvg,
  "sprites/waterfall.svg": waterfallSvg,
  "sprites/wind-up-key.svg": windUpKeySvg,
  "sprites/window-glow.svg": windowGlowSvg,
  "sprites/workshop-window.svg": workshopWindowSvg,
};
