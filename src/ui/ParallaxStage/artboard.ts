import type { CSSProperties } from 'react'

// The realm artboard (design §2.2, §4): 1600×900 world units, shown with
// cover semantics, the same convention as the Opening and Society scenes.

export const ART_W = 1600
export const ART_H = 900

/** Absolute position of an artboard point, in % of the artboard box. */
export function artPosition(x: number, y: number): CSSProperties {
  return { left: `${(x / ART_W) * 100}%`, top: `${(y / ART_H) * 100}%` }
}

/** A box on the artboard, in % of the artboard box. */
export function artBox(x: number, y: number, width: number, height: number): CSSProperties {
  return { ...artPosition(x, y), width: `${(width / ART_W) * 100}%`, height: `${(height / ART_H) * 100}%` }
}

export interface Camera {
  /** Artboard point at the centre of the view. */
  x: number
  y: number
  /** At most 1.35 (REQ-R06-03). */
  zoom: number
}

export const MAX_ZOOM = 1.35
export const HOME_CAMERA: Camera = { x: ART_W / 2, y: ART_H / 2, zoom: 1 }

/** CSS variables that place `camera` (applied by the stage's artboard transform). */
export function cameraVariables(camera: Camera): Record<string, string> {
  const zoom = Math.min(Math.max(camera.zoom, 1), MAX_ZOOM)
  return {
    '--cam-x': (((ART_W / 2 - camera.x) / ART_W) * 100).toFixed(3),
    '--cam-y': (((ART_H / 2 - camera.y) / ART_H) * 100).toFixed(3),
    '--cam-zoom': zoom.toFixed(4),
  }
}

/** World units per CSS px for a stage of this size (cover fit). */
export function coverScale(stageWidth: number, stageHeight: number): number {
  return Math.max(stageWidth / ART_W, stageHeight / ART_H)
}
