import { useRef } from 'react'
import type { CSSProperties } from 'react'

import { useLookAt } from '@core/realm/hooks/useLookAt'
import type { CharacterProps } from '@core/realm/types'

import { KEEPER_AT } from '../content/layout'
import { HUB_INK as I } from '../content/palette'
import { useAtelierSession } from './atelierSession'
import { barnabyPose } from './barnabyPose'

/**
 * Barnaby Fizzwick and Whistle, the inventors of the Peculiar Atelier (design §7.5, provisional
 * names). Barnaby has slightly oversized round glasses, elaborate Victorian clothes in plum and
 * copper, a tool belt, messy silver hair and a magnifying lens on a strap. Whistle is a small
 * teapot-shaped steam bot that hovers and puffs. Decorative: the shell's button carries his name.
 */
export function BarnabyFizzwick({ pose, look, still, detail }: CharacterProps) {
  const ref = useRef<SVGSVGElement>(null)
  useLookAt(ref, KEEPER_AT, look)
  const { hatToss } = useAtelierSession()
  const p = barnabyPose(hatToss ? 'celebrate' : pose)
  const moving = !still
  const smile = p.glassesDown || p.armsUp
  return (
    <svg ref={ref} aria-hidden="true" data-character="barnaby-fizzwick" data-pose={pose} data-hat-toss={String(hatToss)} viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      <ellipse cx="100" cy="196" rx="52" ry="5" fill={I.night} opacity="0.45" />
      <g className={moving && pose === 'idle' && detail === 'full' ? 'animate-realm-bob-slow' : ''} style={{ '--bob': '-2px' } as CSSProperties}>
        {/* Legs and buckled shoes */}
        <path d="M86 160 V190 M114 160 V190" stroke={I.violetDeep} strokeWidth="12" strokeLinecap="round" />
        <path d="M78 192 H94 M106 192 H122" stroke={I.woodDark} strokeWidth="7" strokeLinecap="round" />
        {/* The plum frock coat with copper buttons and tails */}
        <path data-part="coat" d="M72 96 C66 120 64 146 66 168 H134 C136 146 134 120 128 96 C118 88 82 88 72 96 Z" fill={I.plum} stroke={I.copperDark} strokeWidth="2" />
        <path d="M100 96 V166" stroke={I.copperDark} strokeWidth="1.5" />
        {[110, 124, 138].map((y) => (
          <circle key={y} cx="94" cy={y} r="2.6" fill={I.copper} />
        ))}
        <path d="M84 94 L100 112 L116 94" fill={I.cream} stroke={I.copperDark} strokeWidth="1.5" />
        {/* The tool belt with a little spanner and a pencil */}
        <rect data-part="tool-belt" x="66" y="140" width="68" height="9" rx="3" fill={I.woodDark} />
        <rect x="96" y="139" width="10" height="11" rx="2" fill={I.copper} />
        <path d="M76 148 V160 M124 148 L128 162" stroke={I.moon} strokeWidth="3" strokeLinecap="round" />
        {/* The magnifying lens on its strap */}
        <path d="M84 96 C90 118 104 124 112 128" fill="none" stroke={I.woodDark} strokeWidth="1.5" />
        <circle data-part="lens" cx="114" cy="130" r="7" fill={I.glass} opacity="0.75" stroke={I.copper} strokeWidth="2" />
        <Arms pointing={p.pointing} armsUp={p.armsUp} sketching={p.sketching} still={still} />
        {/* Head, messy silver hair, the oversized round glasses that follow the child's focus */}
        <g data-part="head">
          <path d="M94 82 V96 H106 V82 Z" fill={I.skin} />
          <ellipse cx="100" cy="66" rx="18" ry="20" fill={I.skin} />
          <path data-part="hair" d="M80 62 C74 44 86 34 96 40 C100 30 116 32 116 42 C128 40 130 56 120 60 C122 50 112 46 106 50 C100 44 88 46 86 56 Z" fill={I.moon} />
          <path d="M80 64 C76 58 78 52 82 50 M120 64 C124 58 122 52 118 50" fill="none" stroke={I.moon} strokeWidth="4" strokeLinecap="round" />
          <g data-part="glasses" data-down={String(p.glassesDown)} style={{ transform: `translateY(${p.glassesDown ? '5px' : '0px'})`, transition: still ? 'none' : 'transform 0.25s ease-out' }}>
            <g style={{ transform: 'translate(calc(var(--look-x, 0) * 1.5px), calc(var(--look-y, 0) * 1.5px))' }}>
              <circle cx="92" cy="66" r="2.6" fill={I.night} />
              <circle cx="108" cy="66" r="2.6" fill={I.night} />
            </g>
            <circle cx="92" cy="66" r="8" fill={I.glass} fillOpacity="0.25" stroke={I.copper} strokeWidth="2.5" />
            <circle cx="108" cy="66" r="8" fill={I.glass} fillOpacity="0.25" stroke={I.copper} strokeWidth="2.5" />
            <path d="M100 66 H100" stroke={I.copper} strokeWidth="2.5" />
          </g>
          <path data-part="smile" d={smile ? 'M92 78 Q100 86 108 78' : 'M94 79 Q100 83 106 79'} fill="none" stroke={I.woodDark} strokeWidth="2" strokeLinecap="round" />
          <circle cx="86" cy="76" r="3" fill={I.rose} opacity="0.6" />
          <circle cx="114" cy="76" r="3" fill={I.rose} opacity="0.6" />
          <Hat tossed={hatToss} still={still} />
        </g>
      </g>
      <Whistle puffs={p.puffs} carries={p.whistleCarries} still={still} />
    </svg>
  )
}

function Arms({ pointing, armsUp, sketching, still }: { pointing: boolean; armsUp: boolean; sketching: boolean; still: boolean }) {
  if (armsUp)
    return (
      <g data-part="arms" data-arms="up">
        <path d="M74 100 C62 86 58 70 60 54 M126 100 C138 86 142 70 140 54" fill="none" stroke={I.plum} strokeWidth="11" strokeLinecap="round" />
        <circle cx="60" cy="50" r="6" fill={I.skin} />
        <circle cx="140" cy="50" r="6" fill={I.skin} />
      </g>
    )
  return (
    <g data-part="arms" data-arms={pointing ? 'point' : sketching ? 'sketch' : 'rest'}>
      <path d={pointing ? 'M126 100 C144 92 158 82 170 74' : 'M126 100 C136 116 138 130 134 140'} fill="none" stroke={I.plum} strokeWidth="11" strokeLinecap="round" />
      <circle cx={pointing ? 172 : 134} cy={pointing ? 72 : 142} r="6" fill={I.skin} />
      {/* The notebook, and a pencil that sketches while he thinks */}
      <path d="M74 100 C66 112 70 122 84 124" fill="none" stroke={I.plum} strokeWidth="11" strokeLinecap="round" />
      <g data-part="notebook" transform="translate(80 112) rotate(-12)">
        <rect width="26" height="20" rx="2" fill={I.cream} stroke={I.copperDark} strokeWidth="1.5" />
        <path d="M5 7 H20 M5 12 H16" stroke={I.dusk} strokeWidth="1.2" />
        {sketching ? (
          <path data-part="pencil" d="M18 2 L28 -10" stroke={I.copper} strokeWidth="3" strokeLinecap="round" className={still ? undefined : 'animate-realm-sway'} style={{ transformBox: 'fill-box', transformOrigin: '0% 100%' }} />
        ) : null}
      </g>
    </g>
  )
}

function Hat({ tossed, still }: { tossed: boolean; still: boolean }) {
  const toss: CSSProperties | undefined = tossed ? { transform: 'translateY(-46px) rotate(-18deg)', transition: still ? 'none' : 'transform 0.6s ease-out' } : { transition: still ? 'none' : 'transform 0.6s ease-in' }
  return (
    <g data-part="hat" data-tossed={String(tossed)} style={{ transformBox: 'view-box', transformOrigin: '100px 40px', ...toss }}>
      <rect x="84" y="20" width="32" height="24" rx="3" fill={I.violetDeep} stroke={I.copperDark} strokeWidth="2" />
      <rect x="76" y="42" width="48" height="6" rx="3" fill={I.violetDeep} />
      <rect x="84" y="36" width="32" height="5" fill={I.copper} />
      <circle cx="110" cy="38" r="3" fill={I.amberLight} />
    </g>
  )
}

/** Whistle: a small teapot-shaped steam bot that hovers 4 px and puffs steam when happy. */
function Whistle({ puffs, carries, still }: { puffs: number; carries: boolean; still: boolean }) {
  return (
    <g data-part="whistle" data-puffs={puffs} data-carries={String(carries)} transform="translate(28 120)">
      <g className={still ? undefined : 'animate-realm-bob'} style={{ '--bob': '-4px' } as CSSProperties}>
        {puffs > 0 && !still
          ? [0, 1].map((k) => (
              <ellipse key={`puff-${String(k)}`} cx={44 + k * 8} cy={-6 - k * 10} rx="7" ry="5" fill={I.cream} opacity="0.8" style={{ animation: `steam-rise 1.2s ease-out ${String(k * 0.35)}s 1 both` }} />
            ))
          : null}
        {puffs > 0 && still ? <ellipse cx="46" cy="-8" rx="7" ry="5" fill={I.cream} opacity="0.7" /> : null}
        <path d="M6 22 C4 6 36 6 34 22 C34 36 6 36 6 22 Z" fill={I.copper} stroke={I.copperDark} strokeWidth="2" />
        <path d="M34 18 L46 8" stroke={I.copper} strokeWidth="5" strokeLinecap="round" />
        <path d="M6 18 C-4 18 -4 30 6 28" fill="none" stroke={I.copperDark} strokeWidth="3" />
        <ellipse cx="20" cy="8" rx="9" ry="3" fill={I.copperDark} />
        <circle cx="20" cy="4" r="3" fill={I.amberLight} />
        <circle cx="15" cy="20" r="2.6" fill={I.night} />
        <circle cx="25" cy="20" r="2.6" fill={I.night} />
        <path d="M15 27 Q20 30 25 27" fill="none" stroke={I.night} strokeWidth="1.5" />
        {carries ? (
          <g data-part="whistle-part" transform="translate(12 38)">
            <path d="M0 0 C-4 8 4 14 8 8 C12 14 20 8 16 0 Z" fill={I.glow} stroke={I.copperDark} strokeWidth="1.5" />
          </g>
        ) : null}
      </g>
    </g>
  )
}
