import type { CSSProperties } from 'react'

import type { SavedCreature, SavedInvention } from '@core/types/progress'

import { COLOUR_ART } from '../../content/colours'
import { HOTSPOTS, RESTORED } from '../../content/layout'
import { HUB_INK as I } from '../../content/palette'
import { lookOf } from '../../challenges/PeculiarCreature/rules'
import { decodeParts } from '../../challenges/ImpossibleInvention/rules'
import { CreatureArt } from '../art/CreatureArt'
import { InventionArt } from '../art/InventionArt'
import { Layer } from './Backdrop'
import type { AtelierWorld } from './world'

// L4, the workshop floor (design §5.5): the workbench, the creature pod machine and the shelf of
// colour bottles hung from a pipe, each under its activity's hotspot, and the restored pieces.

export interface WorkshopProps {
  world: AtelierWorld
  invention: Pick<SavedInvention, 'base' | 'parts'>
  creature: Omit<SavedCreature, 'kind' | 'id'>
  animate: boolean
  fade: string
}

export function Workshop({ world, invention, creature, animate, fade }: WorkshopProps) {
  const bench = HOTSPOTS['impossible-invention']
  const pod = HOTSPOTS['peculiar-creature']
  const shelf = HOTSPOTS['colour-alchemy']
  return (
    <Layer name="l4-workshop">
      {/* The floor: warm planks in a gentle diagonal */}
      <path d="M0 600 L1600 560 V900 H0 Z" fill={I.woodDark} />
      {[640, 700, 770, 850].map((y, k) => (
        <path key={`plank-${String(y)}`} d={`M0 ${String(y + k * 4)} L1600 ${String(y - 40 + k * 10)}`} stroke={I.wood} strokeWidth="3" opacity="0.5" />
      ))}
      {[200, 520, 860, 1200].map((x) => (
        <path key={`seam-${String(x)}`} d={`M${String(x)} ${String(600 - x * 0.025)} L${String(x - 120)} 900`} stroke={I.wood} strokeWidth="2" opacity="0.4" />
      ))}

      {/* The workbench and its turntable (Impossible Invention) */}
      <g data-place="workbench">
        <path d={`M${String(bench.x - 130)} ${String(bench.y - 6)} H${String(bench.x + 130)} L${String(bench.x + 116)} ${String(bench.y + 18)} H${String(bench.x - 116)} Z`} fill={I.woodLight} stroke={I.woodDark} strokeWidth="4" />
        <path d={`M${String(bench.x - 108)} ${String(bench.y + 18)} V${String(bench.y + 96)} M${String(bench.x + 108)} ${String(bench.y + 18)} V${String(bench.y + 96)}`} stroke={I.woodDark} strokeWidth="12" />
        <ellipse cx={bench.x} cy={bench.y - 10} rx="56" ry="12" fill={I.copper} stroke={I.copperDark} strokeWidth="3" />
        {/* A half-built thing on the turntable, and the lever */}
        <rect x={bench.x - 22} y={bench.y - 56} width="44" height="40" rx="10" fill={world.inventionFloats ? I.glass : I.grey} stroke={I.plum} strokeWidth="2.5" style={{ transition: fade }} />
        <path d={`M${String(bench.x + 92)} ${String(bench.y - 6)} L${String(bench.x + 110)} ${String(bench.y - 58)}`} stroke={I.moon} strokeWidth="5" strokeLinecap="round" />
        <circle cx={bench.x + 110} cy={bench.y - 62} r="7" fill={I.rose} />
        {/* Sketches and a pencil */}
        <rect x={bench.x - 116} y={bench.y - 22} width="44" height="16" rx="2" fill={I.cream} transform={`rotate(-6 ${String(bench.x - 94)} ${String(bench.y - 14)})`} />
      </g>

      {/* The creature pod machine (Design a Peculiar Creature) */}
      <g data-place="creature-pod">
        <rect x={pod.x - 52} y={pod.y + 22} width="104" height="40" rx="10" fill={I.copperDark} stroke={I.woodDark} strokeWidth="3" />
        <path d={`M${String(pod.x - 44)} ${String(pod.y + 24)} C${String(pod.x - 50)} ${String(pod.y - 70)} ${String(pod.x + 50)} ${String(pod.y - 70)} ${String(pod.x + 44)} ${String(pod.y + 24)} Z`} fill={I.glass} fillOpacity={world.creaturePeeks ? 0.25 : 0.4} stroke={I.copper} strokeWidth="4" style={{ transition: fade }} />
        <path d={`M${String(pod.x - 28)} ${String(pod.y - 20)} C${String(pod.x - 20)} ${String(pod.y - 40)} ${String(pod.x)} ${String(pod.y - 46)} ${String(pod.x + 12)} ${String(pod.y - 40)}`} fill="none" stroke={I.cream} strokeWidth="3" opacity="0.5" />
        {[pod.x - 30, pod.x, pod.x + 30].map((x, k) => (
          <circle key={`dial-${String(x)}`} cx={x} cy={pod.y + 42} r="8" fill={world.creaturePeeks || k === 1 ? I.amberLight : I.violetDeep} stroke={I.woodDark} strokeWidth="2" />
        ))}
        {/* A soft swirl of sleeping peculiarity inside the pod */}
        {!world.creaturePeeks ? <path d={`M${String(pod.x - 16)} ${String(pod.y)} C${String(pod.x - 16)} ${String(pod.y - 20)} ${String(pod.x + 16)} ${String(pod.y - 20)} ${String(pod.x + 12)} ${String(pod.y)} C${String(pod.x + 8)} ${String(pod.y + 12)} ${String(pod.x - 6)} ${String(pod.y + 8)} ${String(pod.x - 4)} ${String(pod.y - 2)}`} fill="none" stroke={I.rose} strokeWidth="4" opacity="0.7" /> : null}
      </g>

      {/* The shelf of colour bottles hung from a pipe (The Colour Alchemy) */}
      <g data-place="colour-shelf">
        <path d={`M${String(shelf.x)} 0 V${String(shelf.y - 50)}`} stroke={I.copperDark} strokeWidth="12" />
        <path d={`M${String(shelf.x - 70)} ${String(shelf.y - 46)} L${String(shelf.x)} ${String(shelf.y - 56)} L${String(shelf.x + 70)} ${String(shelf.y - 46)}`} fill="none" stroke={I.copper} strokeWidth="2" />
        <rect x={shelf.x - 84} y={shelf.y + 26} width="168" height="12" rx="3" fill={I.woodLight} stroke={I.woodDark} strokeWidth="3" />
        {(['red', 'yellow', 'blue', 'white', 'midnight'] as const).map((c, k) => {
          const x = shelf.x - 64 + k * 32
          return (
            <g key={c} data-bottle-art={c}>
              {world.coloured ? <circle cx={x} cy={shelf.y + 6} r="16" fill={I.glow} opacity="0.3" /> : null}
              <path d={`M${String(x - 9)} ${String(shelf.y + 26)} V${String(shelf.y)} C${String(x - 9)} ${String(shelf.y - 8)} ${String(x - 4)} ${String(shelf.y - 10)} ${String(x - 4)} ${String(shelf.y - 18)} H${String(x + 4)} C${String(x + 4)} ${String(shelf.y - 10)} ${String(x + 9)} ${String(shelf.y - 8)} ${String(x + 9)} ${String(shelf.y)} V${String(shelf.y + 26)} Z`} fill={world.coloured ? COLOUR_ART[c] : I.grey} stroke={I.cream} strokeWidth="1.5" style={{ transition: fade }} />
              <rect x={x - 4} y={shelf.y - 24} width="8" height="6" rx="1.5" fill={I.copper} />
            </g>
          )
        })}
      </g>

      {/* Restored: the child's invention floats above the workshop */}
      {world.inventionFloats ? (
        <g data-restored="invention" className={animate ? 'animate-realm-bob' : undefined} style={{ '--bob': '-10px' } as CSSProperties}>
          <g transform={`translate(${String(RESTORED.invention.x - 70)} ${String(RESTORED.invention.y - 70)}) scale(0.7)`}>
            <circle cx="100" cy="100" r="90" fill={I.glow} opacity="0.15" />
            <InventionArt base={invention.base} parts={decodeParts(invention.parts)} active={animate} />
          </g>
        </g>
      ) : null}

      {/* Restored: the child's creature peeks from its crate and waves */}
      {world.creaturePeeks ? (
        <g data-restored="creature">
          <g transform={`translate(${String(RESTORED.creature.x - 50)} ${String(RESTORED.creature.y - 70)}) scale(0.5)`} className={animate ? 'animate-realm-bob' : undefined} style={{ '--bob': '-6px' } as CSSProperties}>
            <CreatureArt look={lookOf(creature)} still={!animate} />
          </g>
          <rect x={RESTORED.creature.x - 50} y={RESTORED.creature.y + 4} width="100" height="56" rx="4" fill={I.wood} stroke={I.woodDark} strokeWidth="3" />
          <path d={`M${String(RESTORED.creature.x - 50)} ${String(RESTORED.creature.y + 4)} L${String(RESTORED.creature.x + 50)} ${String(RESTORED.creature.y + 60)} M${String(RESTORED.creature.x + 50)} ${String(RESTORED.creature.y + 4)} L${String(RESTORED.creature.x - 50)} ${String(RESTORED.creature.y + 60)}`} stroke={I.woodDark} strokeWidth="3" />
        </g>
      ) : null}
    </Layer>
  )
}
