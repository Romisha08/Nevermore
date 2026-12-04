import type { CSSProperties } from 'react'

import { SPRITE_ART, WORLD_ART } from '../atlasAssets'
import { LIGHTHOUSE_LAMP, SHIP_TRACKS } from '../atlasLayout'
import type { ShipTrack } from '../atlasLayout'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { ArtImage } from './ArtImage'
import { WORLD_BOX } from './worldConstants'

export interface WorldDetailsProps {
  motion: AtlasMotion
}

/** Ruins, lighthouse, standing stones, moon gate, sunken clock and shrine (design §4.8). Never interactive. */
export function IsletsLayer({ motion }: WorldDetailsProps) {
  return <ArtImage src={WORLD_ART.islets} box={WORLD_BOX} layer="islets" fade={motion !== 'static'} />
}

/** The islets' small steady lights, plus the lighthouse lamp that pulses gently every 5 s (never sweeps). */
export function IsletLights({ motion }: WorldDetailsProps) {
  const moving = motion === 'full'
  return (
    <>
      <ArtImage src={WORLD_ART.isletLights} box={WORLD_BOX} layer="islet-lights" fade={motion !== 'static'} />
      <ArtImage
        src={SPRITE_ART[LIGHTHOUSE_LAMP.kind]}
        box={LIGHTHOUSE_LAMP.box}
        layer="lighthouse-lamp"
        className={moving ? 'animate-glow-pulse' : ''}
        style={moving ? { animationDuration: `${LIGHTHOUSE_LAMP.durationS}s` } : undefined}
        fade={motion !== 'static'}
      />
    </>
  )
}

function Ship({ track, motion }: { track: ShipTrack; motion: AtlasMotion }) {
  const moving = motion === 'full'
  const half = track.size / 2
  const sail = {
    left: track.from.x - half,
    top: track.from.y - half,
    width: track.size,
    height: track.size,
    '--sail-dx': `${track.to.x - track.from.x}px`,
    '--sail-dy': `${track.to.y - track.from.y}px`,
    ...(moving ? { animationDuration: `${track.durationS}s`, animationDelay: `${track.delayS}s` } : {}),
  } as CSSProperties
  // Lite and reduced motion park each ship at the start of its track (design §8.4, §8.5).
  return (
    <div aria-hidden="true" data-ship={track.id} className={`pointer-events-none absolute ${moving ? 'animate-ship-sail' : ''}`} style={sail}>
      <ArtImage
        src={SPRITE_ART[track.kind]}
        box={{ x: 0, y: 0, w: track.size, h: track.size }}
        layer="ship"
        className={moving ? 'animate-ship-bob' : ''}
        fade={motion !== 'static'}
      />
    </div>
  )
}

/** Four friendly ships with violet sails and warm lanterns, sailing slowly back and forth. */
export function ShipsLayer({ motion }: WorldDetailsProps) {
  return (
    <>
      {SHIP_TRACKS.map((track) => (
        <Ship key={track.id} track={track} motion={motion} />
      ))}
    </>
  )
}
