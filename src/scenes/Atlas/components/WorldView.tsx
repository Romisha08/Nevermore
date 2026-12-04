import type { CSSProperties, Ref } from 'react'

import { KINGDOMS, WORLD_SIZE } from '../atlasLayout'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { CastleIsland, CastleLights } from './CastleArt'
import { FilterWarmup } from './FilterWarmup'
import { FogBands } from './FogBands'
import { KingdomArt } from './KingdomArt'
import { BridgesLayer, RoadsLayer } from './RoadsAndBridges'
import { IsletLights, IsletsLayer, ShipsLayer } from './WorldDetails'

/** The camera moves the whole world with one transform (design §11.1). Variables are written by the camera. */
const WORLD_STYLE: CSSProperties = {
  width: WORLD_SIZE,
  height: WORLD_SIZE,
  transformOrigin: '0 0',
  transform: 'translate(var(--cam-x, 0px), var(--cam-y, 0px)) scale(var(--cam-s, 0))',
}

export interface WorldViewProps {
  motion: AtlasMotion
  ref?: Ref<HTMLDivElement>
}

/**
 * Every world art layer, back to front (design §3.5, §7.2): bridges and islets,
 * the castle island, each kingdom's glow and land, the golden roads, all
 * lights, each kingdom's sprites and mist, ships, then map-wide fog. The sea is
 * drawn behind this by the scene. Decorative only: hidden from assistive
 * technology and never a pointer target.
 */
export function WorldView({ motion, ref }: WorldViewProps) {
  return (
    <div ref={ref} aria-hidden="true" data-atlas-world="" className="pointer-events-none absolute left-0 top-0 z-base" style={WORLD_STYLE}>
      <BridgesLayer motion={motion} />
      <IsletsLayer motion={motion} />
      <CastleIsland motion={motion} />
      {KINGDOMS.map((k) => (
        <KingdomArt key={k.id} kingdom={k} layer="base" motion={motion} />
      ))}
      <RoadsLayer motion={motion} />
      <CastleLights motion={motion} />
      <IsletLights motion={motion} />
      {KINGDOMS.map((k) => (
        <KingdomArt key={k.id} kingdom={k} layer="top" motion={motion} />
      ))}
      <ShipsLayer motion={motion} />
      <FogBands motion={motion} />
      <FilterWarmup />
    </div>
  )
}
