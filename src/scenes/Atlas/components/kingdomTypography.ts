import type { CSSProperties } from "react";

import type { RealmId } from "@core/types/realm";

// ═══════════════════════════════════════════════════════════════════════════
// Each kingdom's name is lettered like an inscription from its own world.
// Fonts are ones already installed on the device (Windows first, then macOS,
// then a generic family), so no font file or dependency is added. Sizes are
// scaled per font, so every name reads at least as large as the 16 px label.
//
// As built: this goes beyond the design system's three font roles, at the
// owner's request for kingdom-specific lettering. No blackletter or script
// that a five-year-old would struggle to read.
// ═══════════════════════════════════════════════════════════════════════════

export interface KingdomLettering {
  /** Words describing the style, for tests and the as-built note. */
  character: string;
  fontFamily: string;
  /** Multiplier on the label size: decorative faces with small letters need more. */
  scale: number;
  style: CSSProperties;
}

export const KINGDOM_LETTERING: Record<RealmId, KingdomLettering> = {
  "whispering-wilds": {
    character: "organic, enchanted storybook",
    fontFamily: "Gabriola, 'Segoe Print', 'Apple Chancery', cursive",
    scale: 1.55,
    style: { fontWeight: 700, letterSpacing: "0.02em", lineHeight: 0.95 },
  },
  "midnight-athenaeum": {
    character: "elegant, scholarly vintage serif",
    fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
    scale: 1.1,
    style: {
      fontVariant: "small-caps",
      letterSpacing: "0.08em",
      fontWeight: 600,
      lineHeight: 1.05,
    },
  },
  "clockwork-crypt": {
    character: "mechanical, engraved Victorian",
    fontFamily:
      "'Copperplate Gothic Bold', Copperplate, Bahnschrift, 'Franklin Gothic Medium', sans-serif",
    scale: 0.95,
    style: {
      textTransform: "uppercase",
      letterSpacing: "0.14em",
      fontWeight: 700,
      lineHeight: 1.1,
    },
  },
  "thornveil-conservatory": {
    character: "delicate botanical flowing serif",
    fontFamily:
      "'Sitka Display', 'Sitka Text', Constantia, 'Iowan Old Style', Georgia, serif",
    scale: 1.15,
    style: {
      fontStyle: "italic",
      letterSpacing: "0.03em",
      fontWeight: 600,
      lineHeight: 1.05,
    },
  },
  "peculiar-atelier": {
    character: "whimsical, artistic handwriting",
    fontFamily:
      "'Ink Free', 'Segoe Print', 'Chalkboard SE', 'Comic Sans MS', cursive",
    scale: 1.2,
    // `rotate`, not `transform`, so the centring translate on the label is kept.
    style: {
      fontWeight: 700,
      letterSpacing: "0.01em",
      lineHeight: 1,
      rotate: "-2deg",
    },
  },
  "hollow-hearth": {
    character: "warm, antique storybook serif",
    fontFamily: "'Bookman Old Style', Cambria, 'Hoefler Text', Georgia, serif",
    scale: 1.1,
    style: { fontWeight: 700, letterSpacing: "0.04em", lineHeight: 1.05 },
  },
};

/**
 * Keeps any lettering readable over bright or busy art: a tight night-deep
 * edge, a soft dark halo, and a faint warm glow. Raised to a golden glow when
 * the kingdom is lifted.
 */
export function letteringShadow(lit: boolean): string {
  const edge =
    "0 0 1px #0D0A1A, 0 0 2px #0D0A1A, 0 1px 3px #0D0A1A, 0 0 10px rgb(13 10 26 / 0.9)";
  return lit
    ? `${edge}, 0 0 14px rgb(244 168 50 / 0.85), 0 0 26px rgb(255 207 122 / 0.55)`
    : `${edge}, 0 0 16px rgb(196 168 255 / 0.35)`;
}
