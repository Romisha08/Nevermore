// ─── Realm Identifiers ───────────────────────────────────────────────────────

export type RealmId =
  | "whispering-wilds"
  | "midnight-athenaeum"
  | "clockwork-crypt"
  | "thornveil-conservatory"
  | "peculiar-atelier"
  | "hollow-hearth";

export const REALM_IDS: RealmId[] = [
  "whispering-wilds",
  "midnight-athenaeum",
  "clockwork-crypt",
  "thornveil-conservatory",
  "peculiar-atelier",
  "hollow-hearth",
];

/** True when `value` is one of the six realm ids (Spec 04, route guard). */
export function isRealmId(value: string): value is RealmId {
  return (REALM_IDS as readonly string[]).includes(value);
}

// ─── Realm Configuration ─────────────────────────────────────────────────────

export interface RealmColorPalette {
  /** Dominant environment color (hex) */
  primary: string;
  /** Highlight and interactive color (hex) */
  accent: string;
  /** Card/panel background within the realm (hex) */
  surface: string;
  /** Primary text color within the realm (hex) */
  text: string;
}

export interface RealmAudioConfig {
  /** Looping background music: /audio/music/<id>.mp3 */
  musicTrack: string;
  /** 0–3 looping environmental ambience layers: /audio/ambience/<id>/<layer>.mp3 */
  ambienceLayers: string[];
  /** Sound played when this realm is selected on the Atlas */
  realmSelectSfx: string;
  /** Sound played on entering the realm */
  realmEnterSfx: string;
}

export interface RealmConfig {
  /** Kebab-case identifier matching the URL segment */
  id: RealmId;
  /** Full display name: "The Whispering Wilds" */
  name: string;
  /** Short child-facing description, ≤10 words */
  tagline: string;
  /** Educational focus: "Logic, reasoning, and pattern recognition" */
  educationalTheme: string;
  /** Realm visual identity palette */
  colorPalette: RealmColorPalette;
  /** All audio assets for this realm */
  audio: RealmAudioConfig;
  /** String file path to SVG placeholder: src/assets/realms/<id>.svg */
  placeholderIcon: string;
}
