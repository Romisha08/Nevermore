import type { CSSProperties } from 'react'

import { FRAME_ART } from '../frameAssets'

import { COMPASS_SIZE, FRAME_GUTTER, MOON_SIZE, MOON_SIZE_SMALL } from './frameLayout'
import { MoonOwl } from './MoonOwl'

export interface ScreenFrameProps {
  /** Large screens (no pan and zoom) also show the compass rose. */
  large: boolean
}

const CORNER_SIZE = 'clamp(56px, 9vmin, 120px)'

/** Corner art is drawn for the top left; the other three are the same piece rotated. */
const CORNERS: { key: string; style: CSSProperties }[] = [
  { key: 'tl', style: { top: 0, left: 0 } },
  { key: 'tr', style: { top: 0, right: 0, transform: 'rotate(90deg)' } },
  { key: 'br', style: { bottom: 0, right: 0, transform: 'rotate(180deg)' } },
  { key: 'bl', style: { bottom: 0, left: 0, transform: 'rotate(270deg)' } },
]

/** Darkens the screen edges like an old map seen by lamplight. Palette night-deep only. */
const VIGNETTE: CSSProperties = {
  background:
    'radial-gradient(ellipse 85% 80% at 55% 50%, rgb(13 10 26 / 0) 60%, rgb(13 10 26 / 0.45) 88%, rgb(13 10 26 / 0.75) 100%)',
}

/**
 * Screen-space decoration over the whole viewport (design §4.10): vignette,
 * four corner ornaments, the crescent moon (upper right) and, on large
 * screens, the compass rose (lower left, in the foot of the dock). Anchored to
 * the viewport, not the stage, so the frame encloses the whole Atlas. Nothing
 * here takes a click and all of it is hidden from assistive technology.
 */
export function ScreenFrame({ large }: ScreenFrameProps) {
  // 30% larger than the first build (was clamp(96px, 15vmin, 220px) and 64 px).
  const moon = large ? MOON_SIZE : MOON_SIZE_SMALL
  return (
    <div aria-hidden="true" data-atlas-frame="" className="pointer-events-none absolute inset-0 z-base overflow-hidden">
      <div data-frame="vignette" className="absolute inset-0" style={VIGNETTE} />
      {CORNERS.map((c) => (
        <img
          key={c.key}
          src={FRAME_ART.corner}
          alt=""
          data-frame="corner"
          draggable={false}
          className="absolute select-none opacity-80"
          style={{ width: CORNER_SIZE, height: CORNER_SIZE, ...c.style }}
        />
      ))}
      <div
        data-frame="moon"
        className="absolute"
        // On small screens the map tools sit in the top-right corner, so the moon moves beside them.
        style={{ top: 'clamp(4px, 2vmin, 24px)', right: large ? 'clamp(4px, 2vmin, 24px)' : '60px', width: moon, height: moon }}
      >
        <img src={FRAME_ART.moon} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
        <MoonOwl />
      </div>
      {large && (
        <img
          src={FRAME_ART.compassRose}
          alt=""
          data-frame="compass"
          draggable={false}
          className="absolute select-none opacity-90"
          style={{ bottom: FRAME_GUTTER, left: FRAME_GUTTER, width: COMPASS_SIZE, height: COMPASS_SIZE }}
        />
      )}
    </div>
  )
}
