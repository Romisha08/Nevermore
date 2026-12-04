import { CASTLE_ART } from '../atlasAssets'
import { CASTLE_BOX_ART } from '../atlasLayout'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { ArtImage } from './ArtImage'

export interface CastleArtProps {
  motion: AtlasMotion
}

/** The Society castle island, drawn first so the first view is quick (design §7.4). */
export function CastleIsland({ motion }: CastleArtProps) {
  return <ArtImage src={CASTLE_ART.island} box={CASTLE_BOX_ART} layer="castle-island" priority fade={motion !== 'static'} />
}

/** The castle's windows and courtyard lamps, flickering gently in full motion. */
export function CastleLights({ motion }: CastleArtProps) {
  return (
    <ArtImage
      src={CASTLE_ART.lights}
      box={CASTLE_BOX_ART}
      layer="castle-lights"
      className={motion === 'full' ? 'animate-flicker' : ''}
      fade={motion !== 'static'}
      fadeDelayMs={60}
    />
  )
}
