import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { realmRegistry } from "@core/routing/realmRegistry";
import * as tokens from "@core/tokens";
import { REALM_IDS } from "@core/types/realm";

import {
  NON_TEXT_MIN,
  TEXT_MIN,
  assertOutline,
  contrastRatio,
  interactiveOutline,
  scanHex,
} from "./contrast";
import { SHARED_ART_PALETTE, paletteVariables } from "./palette";

// Spec 04 task 1.5 (REQ-R06-11, A6, D18).

describe("shared art palette (design §9.5)", () => {
  it("has exactly the five shared colours", () => {
    expect(SHARED_ART_PALETTE).toEqual({
      "silver-moon": "#C9D3E6",
      "glow-gold": "#FFD98A",
      burgundy: "#5C1A2E",
      "dusty-rose": "#C98A9B",
      "smoky-violet": "#4B3F6B",
    });
  });

  it("becomes --art-* custom properties, realm entries included", () => {
    expect(paletteVariables({ "forest-deep": "#0F2A24" })).toMatchObject({
      "--art-silver-moon": "#C9D3E6",
      "--art-forest-deep": "#0F2A24",
    });
  });

  // Phase 7 protected-file allowance (owner-approved): tokens.ts gains exactly four Hollow Hearth
  // entrance tokens. Its byte hash is replaced by this exact list of every token and its value, so
  // any other change to a token still fails. (The editor's formatter also rewrote the file's quote
  // and semicolon style, which changes the bytes but no value.)
  it("tokens.ts holds exactly the baseline tokens plus the four approved Hollow Hearth tokens", () => {
    const text = readFileSync(
      resolve(process.cwd(), "src/core/tokens/tokens.ts"),
      "utf8",
    );
    const found = Object.fromEntries(
      [...text.matchAll(/^export const (\w+) = (.+?);?$/gm)].map((m) => [
        m[1],
        m[2].replace(/["';\s]/g, ""),
      ]),
    );
    expect(found).toEqual({
      COLOR_NIGHT_DEEP: "#0D0A1A",
      COLOR_NIGHT_MID: "#1A1430",
      COLOR_NIGHT_SURFACE: "#241D42",
      COLOR_NIGHT_ELEVATED: "#2E2654",
      COLOR_PARCHMENT_DARK: "#C8A96E",
      COLOR_PARCHMENT_MID: "#E8D5A3",
      COLOR_PARCHMENT_LIGHT: "#F5EDD6",
      COLOR_PARCHMENT_PALE: "#FBF7EE",
      COLOR_MOON_PURPLE: "#9B6DFF",
      COLOR_MOON_PURPLE_LIGHT: "#C4A8FF",
      COLOR_LANTERN_AMBER: "#F4A832",
      COLOR_LANTERN_AMBER_LIGHT: "#FFCF7A",
      COLOR_MIST_BLUE: "#6BA3D6",
      COLOR_MIST_BLUE_LIGHT: "#A8C8E8",
      COLOR_MOSS_GREEN: "#4A7C59",
      COLOR_MOSS_GREEN_LIGHT: "#7DB896",
      COLOR_COPPER_RUST: "#C4622D",
      COLOR_INK_BLACK: "#1C1424",
      COLOR_GHOST_WHITE: "#EEF0F8",
      COLOR_REALM_WILDS_PRIMARY: "#3D7A5E",
      COLOR_REALM_WILDS_ACCENT: "#9B6DFF",
      COLOR_REALM_ATHENAEUM_PRIMARY: "#4A3580",
      COLOR_REALM_ATHENAEUM_ACCENT: "#F4A832",
      COLOR_REALM_CRYPT_PRIMARY: "#8B4513",
      COLOR_REALM_CRYPT_ACCENT: "#C4622D",
      COLOR_REALM_CONSERVATORY_PRIMARY: "#2D5A3D",
      COLOR_REALM_CONSERVATORY_ACCENT: "#7DB896",
      COLOR_REALM_ATELIER_PRIMARY: "#7B3FA0",
      COLOR_REALM_ATELIER_ACCENT: "#F4A832",
      COLOR_REALM_HEARTH_PRIMARY: "#8B2252",
      COLOR_REALM_HEARTH_ACCENT: "#FFCF7A",
      COLOR_REALM_HEARTH_EMERALD: "#176B52",
      COLOR_REALM_HEARTH_BLUE: "#286B9B",
      COLOR_REALM_HEARTH_TEAL: "#173D4A",
      COLOR_REALM_HEARTH_NAVY: "#101D32",
      SPACE_1: "4px",
      SPACE_2: "8px",
      SPACE_3: "12px",
      SPACE_4: "16px",
      SPACE_5: "24px",
      SPACE_6: "32px",
      SPACE_7: "48px",
      SPACE_8: "64px",
      TOUCH_MIN: "44px",
      TOUCH_COMFORTABLE: "56px",
      Z_BASE: "0",
      Z_RAISED: "10",
      Z_OVERLAY: "20",
      Z_MODAL: "30",
      Z_TOAST: "40",
      Z_TOP: "50",
      FONT_SIZE_BODY_SM: "14px",
      FONT_SIZE_BODY: "16px",
      FONT_SIZE_HEADING: "24px",
      FONT_SIZE_DISPLAY: "32px",
      FONT_SIZE_HERO: "48px",
    });
  });

  it("leaves the other two global token files byte-identical (no new global tokens)", () => {
    const expected: Record<string, string> = {
      "tailwind.config.ts":
        "d7a531cd8f8a3301f45f962d08d06caab6809832652ae0a2c0bfde3ba30855f1",
      "src/styles/global.css":
        "206a6ada8056f98c0538f725b90cf3ecd77c72a408f7db917d077ae069c6a6c2",
    };
    for (const [file, hash] of Object.entries(expected)) {
      const actual = createHash("sha256")
        .update(readFileSync(resolve(process.cwd(), file)))
        .digest("hex");
      expect(actual, file).toBe(hash);
    }
  });
});

describe("functional contrast (design §9.3)", () => {
  it.each([
    [
      "parchment-light on night-surface",
      tokens.COLOR_PARCHMENT_LIGHT,
      tokens.COLOR_NIGHT_SURFACE,
    ],
    [
      "parchment-light on night-deep",
      tokens.COLOR_PARCHMENT_LIGHT,
      tokens.COLOR_NIGHT_DEEP,
    ],
    [
      "parchment-light on night-elevated",
      tokens.COLOR_PARCHMENT_LIGHT,
      tokens.COLOR_NIGHT_ELEVATED,
    ],
    [
      "lantern-amber-light on night-surface (speaker name)",
      tokens.COLOR_LANTERN_AMBER_LIGHT,
      tokens.COLOR_NIGHT_SURFACE,
    ],
    [
      "moon-purple-light on night-surface",
      tokens.COLOR_MOON_PURPLE_LIGHT,
      tokens.COLOR_NIGHT_SURFACE,
    ],
    [
      "ink-black on parchment-mid",
      tokens.COLOR_INK_BLACK,
      tokens.COLOR_PARCHMENT_MID,
    ],
    [
      "ink-black on lantern-amber (primary button)",
      tokens.COLOR_INK_BLACK,
      tokens.COLOR_LANTERN_AMBER,
    ],
  ])("text: %s reaches 4.5:1", (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(TEXT_MIN);
  });

  it.each(REALM_IDS)(
    "%s: realm text colour reaches 4.5:1 on its surface",
    (id) => {
      const { text, surface } = realmRegistry[id].colorPalette;
      expect(contrastRatio(text, surface)).toBeGreaterThanOrEqual(TEXT_MIN);
    },
  );

  it.each(REALM_IDS)(
    "%s: the interactive outline reaches 3:1 on the realm surface and on night-surface",
    (id) => {
      const palette = realmRegistry[id].colorPalette;
      const outline = interactiveOutline(palette);
      expect(outline).not.toBe(palette.primary);
      expect(contrastRatio(outline, palette.surface)).toBeGreaterThanOrEqual(
        NON_TEXT_MIN,
      );
      expect(
        contrastRatio(outline, tokens.COLOR_NIGHT_SURFACE),
      ).toBeGreaterThanOrEqual(NON_TEXT_MIN);
    },
  );

  it.each(REALM_IDS)(
    "%s: the global focus ring (moon-purple) reaches 3:1 on the realm surface",
    (id) => {
      expect(
        contrastRatio(
          tokens.COLOR_MOON_PURPLE,
          realmRegistry[id].colorPalette.surface,
        ),
      ).toBeGreaterThanOrEqual(NON_TEXT_MIN);
    },
  );

  it("rejects a realm primary that fails 3:1 as an outline or focus indicator", () => {
    const failing = REALM_IDS.map(
      (id) => realmRegistry[id].colorPalette,
    ).filter((p) => contrastRatio(p.primary, p.surface) < NON_TEXT_MIN);
    expect(failing.length).toBeGreaterThan(0);
    for (const p of failing)
      expect(() => {
        assertOutline(p.primary, p.surface);
      }).toThrow(/below 3:1/);
  });
});

describe("hex scanner", () => {
  const allowed = new Set(["#0D0A1A", "#C9D3E6"]);

  it("passes files that use only allowed colours", () => {
    const scan = scanHex(
      [{ path: "a.tsx", text: "const a = '#0d0a1a'; const b = '#C9D3E6'" }],
      allowed,
    );
    expect(scan.strict).toEqual([]);
  });

  it("fails on a stray hex in code and only reports one in SVG", () => {
    const scan = scanHex(
      [
        { path: "b.ts", text: "fill: '#123456'" },
        { path: "c.svg", text: '<path fill="#654321"/>' },
      ],
      allowed,
    );
    expect(scan.strict).toEqual([{ file: "b.ts", hex: "#123456" }]);
    expect(scan.advisory).toEqual([{ file: "c.svg", hex: "#654321" }]);
  });
});
