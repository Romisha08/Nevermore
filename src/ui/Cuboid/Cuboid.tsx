import { useEffect } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import type { DetailLevel } from '@core/realm/types'

import { registerCuboid } from './cuboidBudget'

export interface CuboidFaces {
  front: string
  top: string
  side: string
}

export interface CuboidProps {
  width: number
  height: number
  depth: number
  faces: CuboidFaces
  /** Degrees. Ignored under Still scene, which shows the cuboid at its best angle. */
  rotateX?: number
  rotateY?: number
  detail: DetailLevel
  still: boolean
  /** Front-face content (a carved symbol, a letter, a numeral). */
  children?: ReactNode
  className?: string
}

const BEST = { x: -14, y: -22 }

/**
 * A CSS 3D box (design §2.2): three tinted faces lit from the realm's light.
 * In lite it is a flat front face with a top edge band, and nothing rotates.
 * Decorative unless wrapped in a labelled control.
 */
export function Cuboid({ width, height, depth, faces, rotateX, rotateY, detail, still, children, className = '' }: CuboidProps) {
  useEffect(() => registerCuboid(), [])

  if (detail === 'lite') {
    return (
      <div data-cuboid="flat" className={`relative ${className}`} style={{ width, height }}>
        <div className="absolute inset-0 rounded-sm" style={{ background: `linear-gradient(to bottom, ${faces.top} 0 14%, ${faces.front} 14%)` }} />
        <div className="relative flex h-full w-full items-center justify-center">{children}</div>
      </div>
    )
  }
  const rx = still ? BEST.x : (rotateX ?? BEST.x)
  const ry = still ? BEST.y : (rotateY ?? BEST.y)
  const face = (style: CSSProperties, background: string, content?: ReactNode) => (
    <div className="absolute left-0 top-0 flex items-center justify-center" style={{ ...style, background, backfaceVisibility: 'hidden' }}>
      {content}
    </div>
  )
  return (
    <div data-cuboid="3d" className={`relative ${className}`} style={{ width, height, perspective: 600 }}>
      <div className="relative h-full w-full" style={{ transformStyle: 'preserve-3d', transform: `rotateX(${String(rx)}deg) rotateY(${String(ry)}deg)` }}>
        {face({ width, height, transform: `translateZ(${String(depth / 2)}px)` }, faces.front, children)}
        {face({ width, height: depth, transform: `rotateX(90deg) translateZ(${String(depth / 2)}px)` }, faces.top)}
        {face(
          { width: depth, height, transform: `rotateY(90deg) translateZ(${String(width - depth / 2)}px)`, transformOrigin: 'left center' },
          faces.side,
        )}
      </div>
    </div>
  )
}
