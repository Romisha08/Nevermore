import { WORLD_ART } from '../atlasAssets'
import { FOG_BANDS, WORLD_CENTER } from '../atlasLayout'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { ArtImage } from './ArtImage'
import { LITE_FOG_BAND } from './worldConstants'

export interface FogBandsProps {
  motion: AtlasMotion
}

/** Soft fog drifting in the sea lanes between kingdom rows, never across a landmark (design §4.9). */
export function FogBands({ motion }: FogBandsProps) {
  const bands = motion === 'lite' ? FOG_BANDS.filter((b) => b.id === LITE_FOG_BAND) : FOG_BANDS
  const moving = motion === 'full'
  return (
    <>
      {bands.map((band) => (
        <ArtImage
          key={band.id}
          src={WORLD_ART.fog}
          layer="fog"
          box={{ x: WORLD_CENTER.x - band.width / 2, y: band.y - band.height / 2, w: band.width, h: band.height }}
          className={moving ? 'animate-fog-drift' : ''}
          style={{
            opacity: band.opacity,
            ...(moving ? { animationDuration: `${band.durationS}s`, animationDelay: `${band.delayS}s` } : {}),
          }}
          fade={motion !== 'static'}
          fadeDelayMs={400}
        />
      ))}
    </>
  )
}
