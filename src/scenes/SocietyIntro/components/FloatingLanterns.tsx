import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'

import floatingLantern from '@assets/scenes/intro/floating-lantern.svg'

import { FLOATING_LANTERNS, LANTERN_MOTES_PER_LANTERN, LANTERN_PARALLAX_PX } from '../hallConfig'
import type { FloatingLantern } from '../hallConfig'

/** 1 size unit: lanterns scale with the smaller of the viewport's height and width. */
const UNIT = 'min(1vh, 1.5vw)'
/** The artwork is 120×220. */
const ASPECT = 120 / 220

/** lantern-amber-light (#FFCF7A) and lantern-amber (#F4A832) */
const HALO_INNER = 'radial-gradient(closest-side, rgba(255, 207, 122, 0.55), rgba(255, 207, 122, 0.18) 45%, rgba(255, 207, 122, 0))'
const HALO_OUTER = 'radial-gradient(closest-side, rgba(244, 168, 50, 0.16), rgba(244, 168, 50, 0.06) 55%, rgba(244, 168, 50, 0))'
const LIGHT_SPILL = 'radial-gradient(closest-side, rgba(244, 168, 50, 0.2), rgba(244, 168, 50, 0))'

/** Mote positions around a lantern, as % of the lantern box (fixed, so every render matches). */
const MOTE_SPOTS = [
  { left: -30, top: 30, size: 2, duration: 7 },
  { left: 120, top: 55, size: 3, duration: 8.5 },
  { left: 40, top: 105, size: 2, duration: 6.5 },
]

function Lantern({ lantern, index, reduceMotion }: { lantern: FloatingLantern; index: number; reduceMotion: boolean }) {
  const height = `calc(${String(lantern.size)} * ${UNIT})`
  const far = lantern.depth < 0.5
  const position = {
    '--lx': `${String(lantern.x)}vw`,
    '--ly': `${String(lantern.y)}vh`,
    '--plx': `${String(lantern.portraitX)}vw`,
    '--ply': `${String(lantern.portraitY)}vh`,
    height,
    width: `calc(${height} * ${String(ASPECT)})`,
    // Parallax: nearer lanterns shift further with the pointer (--mx and --my are −1…1).
    transform: `translate(-50%, -50%) translate(calc(var(--mx, 0) * ${String(LANTERN_PARALLAX_PX.x * lantern.depth)}px), calc(var(--my, 0) * ${String(LANTERN_PARALLAX_PX.y * lantern.depth)}px))`,
    transition: 'transform 900ms ease-out',
    zIndex: Math.round(lantern.depth * 10),
  } as CSSProperties

  return (
    <div
      data-floating-lantern=""
      data-depth={lantern.depth}
      className="absolute left-[var(--lx)] top-[var(--ly)] portrait:left-[var(--plx)] portrait:top-[var(--ply)]"
      style={position}
    >
      {/* Volumetric-style light: a wide faint outer halo, a warmer inner glow, and a soft spill below */}
      <div
        aria-hidden="true"
        data-lantern-halo=""
        className="pointer-events-none absolute left-1/2 top-[52%] aspect-square w-[520%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: HALO_OUTER, opacity: 0.55 + 0.45 * lantern.depth }}
      />
      <div
        aria-hidden="true"
        data-lantern-halo=""
        className={`pointer-events-none absolute left-1/2 top-[52%] aspect-square w-[230%] -translate-x-1/2 -translate-y-1/2 rounded-full ${reduceMotion ? '' : 'animate-glow-pulse'}`}
        style={{
          background: HALO_INNER,
          opacity: 0.5 + 0.5 * lantern.depth,
          ...(reduceMotion ? {} : { animationDuration: `${String(lantern.duration * 0.8)}s`, animationDelay: `${String(lantern.delay)}s` }),
        }}
      />
      <div
        aria-hidden="true"
        data-lantern-spill=""
        className="pointer-events-none absolute left-1/2 top-[88%] h-[70%] w-[190%] -translate-x-1/2 rounded-[50%]"
        style={{ background: LIGHT_SPILL, opacity: 0.25 + 0.35 * lantern.depth }}
      />

      {/* The lantern itself floats and sways on its own rhythm. Far lanterns are softer and dimmer. */}
      <div
        className={`relative h-full w-full ${reduceMotion ? '' : 'animate-lantern-float'}`}
        style={
          {
            '--lantern-lift': `-${String(Math.round(6 + 10 * lantern.depth))}px`,
            ...(reduceMotion ? {} : { animationDuration: `${String(lantern.duration)}s`, animationDelay: `${String(lantern.delay)}s` }),
          } as CSSProperties
        }
      >
        <img
          src={floatingLantern}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-full w-full select-none object-contain"
          style={{
            filter: far
              ? 'blur(0.6px) saturate(0.85) brightness(0.85)'
              : `drop-shadow(0 ${String(Math.round(4 + 6 * lantern.depth))}px ${String(Math.round(6 + 8 * lantern.depth))}px rgba(13, 10, 26, 0.5))`,
            opacity: far ? 0.8 : 1,
          }}
        />
      </div>

      {/* Tiny motes drifting in the lantern light */}
      {MOTE_SPOTS.slice(0, LANTERN_MOTES_PER_LANTERN).map((mote, m) => (
        <div
          key={m}
          aria-hidden="true"
          data-lantern-mote=""
          className={`pointer-events-none absolute rounded-full bg-lantern-amber-light ${reduceMotion ? 'opacity-40' : 'animate-dust-float'}`}
          style={{
            left: `${String(mote.left)}%`,
            top: `${String(mote.top)}%`,
            width: mote.size,
            height: mote.size,
            ...(reduceMotion
              ? {}
              : { animationDuration: `${String(mote.duration + index * 0.4)}s`, animationDelay: `${String(-(index + m) * 1.3)}s` }),
          }}
        />
      ))}
    </div>
  )
}

/**
 * Magical lanterns floating in the Society Hall, on either side of the
 * conversation group. Layered SVG and CSS give a 2.5D look: depth sets size,
 * softness, brightness, float lift and pointer parallax. Purely decorative,
 * and painted behind Morrow and the dialogue.
 * Reduced motion: no float, sway, parallax, glow pulse or drifting motes.
 */
export function FloatingLanterns() {
  const reduceMotion = useReducedMotion() ?? false
  const layerRef = useRef<HTMLDivElement>(null)

  // Gentle pointer parallax (mouse and pen only; touch has no hover position).
  useEffect(() => {
    const layer = layerRef.current
    if (reduceMotion || !layer) return
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const mx = (event.clientX / window.innerWidth) * 2 - 1
      const my = (event.clientY / window.innerHeight) * 2 - 1
      layer.style.setProperty('--mx', mx.toFixed(3))
      layer.style.setProperty('--my', my.toFixed(3))
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      layer.style.removeProperty('--mx')
      layer.style.removeProperty('--my')
    }
  }, [reduceMotion])

  return (
    // `isolate`: the lanterns' depth order stays inside this layer, always below the conversation group.
    <div ref={layerRef} aria-hidden="true" data-floating-lanterns="" className="pointer-events-none absolute inset-0 isolate">
      {FLOATING_LANTERNS.map((lantern, index) => (
        <Lantern key={index} lantern={lantern} index={index} reduceMotion={reduceMotion} />
      ))}
    </div>
  )
}
