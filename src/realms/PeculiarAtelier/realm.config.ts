import type { RealmConfig } from "@core/types/realm";

export const peculiarAtelierConfig: RealmConfig = {
  id: "peculiar-atelier",
  name: "The Peculiar Atelier",
  tagline: "Create the impossible, imagine the unthinkable",
  educationalTheme: "Creativity, imagination, drawing, and experimentation",
  colorPalette: {
    primary: "#7B3FA0",
    accent: "#F4A832",
    surface: "#1E0D2A",
    text: "#F5EDD6",
  },
  // Task 6.10: generated WAV placeholders (scripts/generate-placeholder-audio.mjs). Only the first
  // ambience layer plays (the one-bed decision, design 9.1); there is no third layer.
  audio: {
    musicTrack: "/audio/music/peculiar-atelier.wav",
    ambienceLayers: [
      "/audio/ambience/peculiar-atelier/mechanical-whirrs.wav",
      "/audio/ambience/peculiar-atelier/magic-sparkles.wav",
    ],
    realmSelectSfx: "/audio/sfx/ui/realm-select.wav",
    realmEnterSfx: "/audio/sfx/ui/realm-enter.wav",
  },
  placeholderIcon: "src/assets/realms/peculiar-atelier.svg",
};
