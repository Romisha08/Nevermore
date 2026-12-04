import type { RealmConfig } from "@core/types/realm";

export const whisperingWildsConfig: RealmConfig = {
  id: "whispering-wilds",
  name: "The Whispering Wilds",
  tagline: "Follow the patterns hidden in the forest",
  educationalTheme: "Logic, reasoning, and pattern recognition",
  colorPalette: {
    primary: "#3D7A5E",
    accent: "#9B6DFF",
    surface: "#241D42",
    text: "#F5EDD6",
  },
  audio: {
    musicTrack: "/audio/music/whispering-wilds.wav",
    // One quiet bed only. The second layer (forest-distant, with its
    // repeating chirps) competed with the firefly notes and is not used.
    ambienceLayers: ["/audio/ambience/whispering-wilds/wind-leaves.wav"],
    realmSelectSfx: "/audio/sfx/ui/realm-select.wav",
    realmEnterSfx: "/audio/sfx/ui/realm-enter.wav",
  },
  placeholderIcon: "src/assets/realms/whispering-wilds.svg",
};
