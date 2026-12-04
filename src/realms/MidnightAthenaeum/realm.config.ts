import type { RealmConfig } from "@core/types/realm";

export const midnightAthenaeumConfig: RealmConfig = {
  id: "midnight-athenaeum",
  name: "The Midnight Athenaeum",
  tagline: "Where words come alive in the dark",
  educationalTheme: "Language, vocabulary, early literacy, and storytelling",
  colorPalette: {
    primary: "#4A3580",
    accent: "#F4A832",
    surface: "#1A1430",
    text: "#F5EDD6",
  },
  audio: {
    musicTrack: "/audio/music/midnight-athenaeum.wav",
    // One quiet bed (design 9.1, one-bed decision). No ticking: a steady tick
    // can read as a heartbeat (child-safety.md).
    ambienceLayers: ["/audio/ambience/midnight-athenaeum/room-tone.wav"],
    realmSelectSfx: "/audio/sfx/ui/realm-select.wav",
    realmEnterSfx: "/audio/sfx/ui/realm-enter.wav",
  },
  placeholderIcon: "src/assets/realms/midnight-athenaeum.svg",
};
