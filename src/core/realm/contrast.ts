import { COLOR_LANTERN_AMBER_LIGHT } from '@core/tokens'
import type { RealmColorPalette } from '@core/types/realm'

// ═══════════════════════════════════════════════════════════════════════════
// WCAG contrast helpers and the realm hex scanner (design §3.13, §9.3,
// REQ-R06-11). Pure, so tests and future art checks share one definition.
// ═══════════════════════════════════════════════════════════════════════════

/** WCAG 2.1 minimums. */
export const TEXT_MIN = 4.5
export const LARGE_TEXT_MIN = 3
/** Focus indicators, interactive outlines and control boundaries (WCAG 1.4.11). */
export const NON_TEXT_MIN = 3

function channel(v: number): number {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex)
  if (!m) throw new Error(`not a #RRGGBB colour: ${hex}`)
  const n = parseInt(m[1], 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/**
 * The colour a realm uses for interactive outlines and state rings (A6).
 * The realm accent when it reaches 3:1 on the realm surface, otherwise
 * lantern-amber-light. Never the realm primary: the primaries are too dark.
 */
export function interactiveOutline(palette: RealmColorPalette): string {
  return contrastRatio(palette.accent, palette.surface) >= NON_TEXT_MIN ? palette.accent : COLOR_LANTERN_AMBER_LIGHT
}

/** Throws when `colour` is not allowed as an outline or focus indicator on `background`. */
export function assertOutline(colour: string, background: string): void {
  const ratio = contrastRatio(colour, background)
  if (ratio < NON_TEXT_MIN)
    throw new Error(`${colour} on ${background} is ${ratio.toFixed(2)}:1, below ${NON_TEXT_MIN}:1 for an outline`)
}

// ─── Hex scanner ──────────────────────────────────────────────────────────────

export interface HexFinding {
  file: string
  hex: string
}

export interface HexScan {
  /** In .ts, .tsx and .css: these fail the test. */
  strict: HexFinding[]
  /** In .svg: reported only, because gradients need shades. */
  advisory: HexFinding[]
}

export function findHexLiterals(text: string): string[] {
  return [...text.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toUpperCase())
}

/** Lists every hex literal in `files` that is not in `allowed`. */
export function scanHex(files: readonly { path: string; text: string }[], allowed: ReadonlySet<string>): HexScan {
  const scan: HexScan = { strict: [], advisory: [] }
  const ok = new Set([...allowed].map((h) => h.toUpperCase()))
  for (const { path, text } of files) {
    const bucket = path.endsWith('.svg') ? scan.advisory : scan.strict
    for (const hex of findHexLiterals(text)) if (!ok.has(hex)) bucket.push({ file: path, hex })
  }
  return scan
}
