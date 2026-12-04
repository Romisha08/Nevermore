import type { RealmConfig } from "@core/types/realm";
export const hollowHearthConfig: RealmConfig = {
  id: "hollow-hearth",
  name: "The Hollow Hearth",
  tagline: "A warm place to understand your feelings",
  educationalTheme:
    "Emotional intelligence, empathy, kindness, and social understanding",
  colorPalette: {
    primary: "#8B2252",
    accent: "#FFCF7A",
    surface: "#1A0810",
    text: "#F5EDD6",
  },
  audio: {
    musicTrack: "/audio/music/hollow-hearth.mp3",
    // The shell plays only the first layer (the one-bed rule, design 9.1). The gentle village wind
    // comes first so no fireplace sound plays under the outdoor entrance (owner decision B4). The
    // files do not exist yet and play as silence; slot 7.10 replaces both paths with WAVs.
    ambienceLayers: [
      "/audio/ambience/hollow-hearth/village-wind.mp3",
      "/audio/ambience/hollow-hearth/fireplace.mp3",
    ],
    realmSelectSfx: "/audio/sfx/ui/realm-select.mp3",
    realmEnterSfx: "/audio/sfx/ui/realm-enter.mp3",
  },
  placeholderIcon: "src/assets/realms/hollow-hearth.svg",
};
