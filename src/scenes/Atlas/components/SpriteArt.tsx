import type { CSSProperties } from 'react'

import { SPRITE_ART } from '../atlasAssets'
import type { SpritePlacement } from '../atlasLayout'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { ArtImage } from './ArtImage'
import { SPRITE_MOTION_CLASS, hiddenInLite } from './spriteMotion'

export interface SpriteArtProps {
  sprite: SpritePlacement
  motion: AtlasMotion
  fadeDelayMs?: number
}

/** One small moving part (gear, spore, page, smoke, boat...). Still under reduced motion and lite. */
export function SpriteArt({ sprite, motion, fadeDelayMs = 0 }: SpriteArtProps) {
  if (motion === 'lite' && hiddenInLite(sprite)) return null
  const moving = motion === 'full'
  const style: CSSProperties = moving
    ? {
        animationDuration: `${sprite.durationS}s`,
        animationDelay: `${sprite.delayS}s`,
        // A weathervane swings from its foot; everything else turns about its centre.
        transformOrigin: sprite.motion === 'sway' ? '50% 100%' : '50% 50%',
      }
    : {}
  return (
    <ArtImage
      src={SPRITE_ART[sprite.kind]}
      box={sprite.box}
      layer={`sprite-${sprite.kind}`}
      className={moving ? SPRITE_MOTION_CLASS[sprite.motion] : ''}
      style={style}
      fade={motion !== 'static'}
      fadeDelayMs={fadeDelayMs}
    />
  )
}
