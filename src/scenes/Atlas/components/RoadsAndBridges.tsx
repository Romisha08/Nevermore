import { WORLD_ART } from '../atlasAssets'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { ArtImage } from './ArtImage'
import { WORLD_BOX } from './worldConstants'

export interface RoadsAndBridgesProps {
  motion: AtlasMotion
}

/** Six lamp-lit road bridges and six old ring bridges. Under the land, so coasts sit on top of their ends. */
export function BridgesLayer({ motion }: RoadsAndBridgesProps) {
  return <ArtImage src={WORLD_ART.bridges} box={WORLD_BOX} layer="bridges" fade={motion !== 'static'} />
}

/** The six identical golden roads, one per kingdom, drawn over the land they reach (design §4.5). */
export function RoadsLayer({ motion }: RoadsAndBridgesProps) {
  return <ArtImage src={WORLD_ART.roads} box={WORLD_BOX} layer="roads" priority fade={motion !== 'static'} fadeDelayMs={100} />
}
