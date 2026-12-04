import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { useProgressStore } from '@core/progress'

import { KINGDOM_ART, REALM_EMBLEMS } from '../atlasAssets'
import { KINGDOM_LIFT } from '../atlasLayout'
import type { ArtBox, KingdomPlacement } from '../atlasLayout'
import { useAtlasUiStore } from '../atlasUiStore'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { ArtImage } from './ArtImage'
import { SpriteArt } from './SpriteArt'
import { KINGDOM_STATE, LIFTED_LAND_FILTER } from './worldConstants'

/** Kingdom mist drifts over 50–65 s (design §8.2); each kingdom gets its own pace. */
const mistSeconds = (order: number): number => 50 + order * 3

const EMBLEM_SIZE = 140
const EASE = 'cubic-bezier(0.2, 0.7, 0.3, 1)'


export interface KingdomArtProps {
  kingdom: KingdomPlacement
  /** `base` sits under the roads (glow and land); `top` sits over them (lights, sprites, mist). */
  layer: 'base' | 'top'
  motion: AtlasMotion
}

function relative(b: ArtBox, origin: ArtBox): ArtBox {
  return { x: b.x - origin.x, y: b.y - origin.y, w: b.w, h: b.h }
}

/** A kingdom-sized box that carries all of one island's layers, so they float together. */
function IslandBox({ box, lifted, moving, children }: { box: ArtBox; lifted: boolean; moving: boolean; children: ReactNode }) {
  const style: CSSProperties = {
    left: box.x,
    top: box.y,
    width: box.w,
    height: box.h,
    transform: lifted ? `translateY(${-KINGDOM_LIFT}px)` : 'none',
    transition: moving ? `transform 350ms ${EASE}` : undefined,
  }
  return (
    <div data-island="" className="pointer-events-none absolute" style={style}>
      {children}
    </div>
  )
}

/**
 * One kingdom's art in its 640 × 640 box (design §6, §7.3). Both states are
 * equally inviting: an unvisited kingdom has more glow and mist, never less
 * contrast, and its landmark is always fully drawn. While its details show,
 * the whole island floats up with a golden outline and a soft shadow below.
 * Under reduced motion it does not move; the outline and glow still show.
 */
export function KingdomArt({ kingdom, layer, motion }: KingdomArtProps) {
  const visited = useProgressStore((s) => s.realms[kingdom.id].visited)
  // Per-kingdom selector: showing one kingdom re-renders only that kingdom (design §11.3).
  const shown = useAtlasUiStore((s) => s.selectedId === kingdom.id)
  const [landLoaded, setLandLoaded] = useState(false)
  const art = KINGDOM_ART[kingdom.id]
  const state = visited ? KINGDOM_STATE.visited : KINGDOM_STATE.unvisited
  const looping = motion === 'full'
  const animated = motion !== 'static'
  const delay = 200 + kingdom.order * 60
  const status = visited ? 'visited' : 'unvisited'
  const home: ArtBox = { x: 0, y: 0, w: kingdom.box.w, h: kingdom.box.h }
  const lifted = shown && animated
  // Opacity eases; the outline filter does not (see LIFTED_LAND_FILTER).
  const ease = animated ? `opacity 300ms ${EASE}` : undefined

  if (layer === 'base') {
    const glowClass = looping && !visited && !shown ? 'animate-glow-pulse' : ''
    const emblem = relative({ x: kingdom.hit.x - EMBLEM_SIZE / 2, y: kingdom.hit.y - EMBLEM_SIZE / 2, w: EMBLEM_SIZE, h: EMBLEM_SIZE }, kingdom.box)
    return (
      <div data-kingdom={kingdom.id} data-status={status} data-lit={shown ? 'shown' : undefined} className="contents">
        <IslandBox box={kingdom.box} lifted={lifted} moving={animated}>
          <ArtImage src={art.glow} box={home} layer="glow" className={glowClass} style={{ opacity: shown ? 1 : state.glow, transition: ease }} fade={animated} fadeDelayMs={delay} />
          <ArtImage
            src={art.land}
            box={home}
            layer="land"
            style={shown ? { filter: LIFTED_LAND_FILTER, transition: ease } : { transition: ease }}
            fade={animated}
            fadeDelayMs={delay}
            onLoaded={() => {
              setLandLoaded(true)
            }}
          />
          {!landLoaded && <ArtImage src={REALM_EMBLEMS[kingdom.id]} layer="emblem" box={emblem} fade={false} />}
        </IslandBox>
      </div>
    )
  }

  const lightsClass = looping && visited ? 'animate-flicker' : ''
  // The mist parts a little while the island is shown, so the golden edge reads through it.
  const mistStyle: CSSProperties = { opacity: shown ? Math.min(state.mist, 0.55) : state.mist, transition: ease }
  if (looping) {
    mistStyle.animationDuration = `${mistSeconds(kingdom.order)}s`
    mistStyle.animationDelay = `-${kingdom.order * 7}s`
  }
  return (
    <div data-kingdom={kingdom.id} data-status={status} className="contents">
      <IslandBox box={kingdom.box} lifted={lifted} moving={animated}>
        <ArtImage
          src={art.lights}
          box={home}
          layer="lights"
          className={lightsClass}
          style={{ opacity: shown ? 1 : state.lights, transition: ease }}
          fade={animated}
          fadeDelayMs={delay}
        />
        {kingdom.sprites.map((sprite) => (
          <SpriteArt key={sprite.id} sprite={{ ...sprite, box: relative(sprite.box, kingdom.box) }} motion={motion} fadeDelayMs={delay} />
        ))}
        <ArtImage src={art.mist} box={home} layer="mist" className={looping ? 'animate-fog-drift' : ''} style={mistStyle} fade={animated} fadeDelayMs={delay} />
      </IslandBox>
    </div>
  )
}
