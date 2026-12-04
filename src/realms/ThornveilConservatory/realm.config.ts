import type { RealmConfig } from "@core/types/realm";

export const thornveilConservatoryConfig: RealmConfig = {
  id: "thornveil-conservatory",
  name: "The Thornveil Conservatory",
  tagline: "Discover the secrets of the living world",
  educationalTheme: "Science, nature, plants, animals, and observation",
  colorPalette: {
    primary: "#2D5A3D",
    accent: "#7DB896",
    surface: "#0F1E14",
    text: "#F5EDD6",
  },
  // Task 5.10: generated WAV placeholders (scripts/generate-placeholder-audio.mjs). Only the first
  // ambience layer plays (the one-bed decision, design 9.1); the restored layer is not added.
  audio: {
    musicTrack: "/audio/music/thornveil-conservatory.wav",
    ambienceLayers: [
      "/audio/ambience/thornveil-conservatory/birdsong.wav",
      "/audio/ambience/thornveil-conservatory/water-gentle.wav",
    ],
    realmSelectSfx: "/audio/sfx/ui/realm-select.wav",
    realmEnterSfx: "/audio/sfx/ui/realm-enter.wav",
  },
  placeholderIcon: "src/assets/realms/thornveil-conservatory.svg",
};
