import type { RealmConfig } from "@core/types/realm";

export const clockworkCryptConfig: RealmConfig = {
  id: "clockwork-crypt",
  name: "The Clockwork Crypt",
  tagline: "Count the gears, solve the mysteries",
  educationalTheme: "Numbers, counting, patterns, and early mathematics",
  colorPalette: {
    primary: "#8B4513",
    accent: "#C4622D",
    surface: "#1C1004",
    text: "#F5EDD6",
  },
  audio: {
    musicTrack: "/audio/music/clockwork-crypt.wav",
    // Two layers and no third (design 9.1). No ticking layer: a steady tick can read as a
    // heartbeat (child-safety.md).
    ambienceLayers: [
      "/audio/ambience/clockwork-crypt/gears-turning.wav",
      "/audio/ambience/clockwork-crypt/steam-and-hum.wav",
    ],
    realmSelectSfx: "/audio/sfx/ui/realm-select.wav",
    realmEnterSfx: "/audio/sfx/ui/realm-enter.wav",
  },
  placeholderIcon: "src/assets/realms/clockwork-crypt.svg",
};
