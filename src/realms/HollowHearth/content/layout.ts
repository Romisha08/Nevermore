import type { ArtRect } from '@core/realm/hotspotLayout'
import type { Discoverable, LightingRigConfig, StagePoint } from '@core/realm/types'

import { HEARTH_INK as I } from './palette'

// Where things sit on the Hollow Hearth artboard (design §5.6): an eye-level view down a cobbled
// village street at dusk, opening into a square with a fountain, and the mansion on its hill.

/** The approved hotspots: a villager at the square's edge, two houses, the lamp post and board. */
export const HOTSPOTS = {
  'what-are-they-feeling': { x: 700, y: 600 },
  'walk-in-their-shoes': { x: 920, y: 640 },
  'kindness-choice': { x: 810, y: 380 },
} as const satisfies Record<string, StagePoint>

/** Each hotspot's hit area, larger than the 124-unit minimum. */
export const HOTSPOT_HIT_DIAMETER = 132

/** Each activity's close-up (zoom at most 1.35). */
export const FOCUS_ZOOM = 1.18

/** Tobias stands on the left of the square with his lantern pole; his button is 70 units above his feet. */
export const TOBIAS_AT: StagePoint = { x: 680, y: 510 }
export const CHARACTER_BUTTON_OFFSET = 70

/** The opaque parts of the L6 foreground: lamp posts and flower boxes at the screen edges. */
export const FOREGROUND_RECTS: readonly ArtRect[] = [
  { id: 'lamp-left', x: 60, y: 300, width: 60, height: 600 },
  { id: 'lamp-right', x: 1480, y: 300, width: 60, height: 600 },
  { id: 'flowers-left', x: 0, y: 800, width: 300, height: 100 },
  { id: 'flowers-right', x: 1300, y: 800, width: 300, height: 100 },
]

/**
 * The five curiosities (design §5.6). The fountain moves from (1000, 620) to (1080, 600): at the
 * design position its hit circle would overlap the Walk in Their Shoes hotspot at (920, 640).
 */
export const CURIOSITIES: readonly Discoverable[] = [
  { id: 'fountain', label: 'Fountain', x: 1080, y: 600, reaction: 'The water arcs up, and a coin glints. Splish!' },
  { id: 'cat', label: 'Window with a cat', x: 360, y: 380, reaction: 'The cat stretches in the warm light and purrs.' },
  { id: 'gate', label: 'Garden gate', x: 1220, y: 640, reaction: 'The gate opens a little. Flowers sway inside.' },
  { id: 'clock', label: 'Mansion clock', x: 800, y: 130, reaction: 'Tock! The clock hands move one tick.' },
  { id: 'flower-box', label: 'Flower box', x: 500, y: 700, reaction: 'The blossoms nod, and a petal floats down.' },
]

/** Cool blue-violet fill from the sky; warm window and lantern glows near the square. */
export const HEARTH_LIGHTING: LightingRigConfig = {
  ambient: I.dusk,
  ambientOpacity: 0.12,
  beams: [{ x: 1250, y: 0, width: 180, length: 560, angle: 20, color: I.moon, opacity: 0.05 }],
  glows: [
    { x: 800, y: 470, radius: 200, color: I.glow, opacity: 0.12 },
    { x: 560, y: 520, radius: 110, color: I.amberLight, opacity: 0.14 },
    { x: 1040, y: 520, radius: 110, color: I.amberLight, opacity: 0.14 },
    { x: 810, y: 380, radius: 80, color: I.candle, opacity: 0.16 },
  ],
  rim: I.glow,
}
