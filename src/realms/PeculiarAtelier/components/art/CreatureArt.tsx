import { useId } from 'react'
import type { CSSProperties } from 'react'

import { HUB_INK as I } from '../../content/palette'
import { NONE } from '../../content/parts'
import type { CreatureLook } from '../../challenges/PeculiarCreature/rules'
import { PatternDef } from './Pattern'

// A peculiar creature (design §6.14), drawn from its recipe in a 200×200 box. Every feature is a
// friendly shape: soft bodies, round or sleepy eyes, no fangs, claws or spikes. Used by the
// creature board, the shelf and the crate in the hub. Decorative (aria-hidden).

export interface CreatureArtProps {
  look: Partial<CreatureLook> & { body: string }
  /** Eyes open (false: asleep in the pod, eyes closed). */
  awake?: boolean
  /** Where the eyes look, each -1 to 1. */
  gaze?: { x: number; y: number }
  /** A one-off wiggle (a giggle) or a spin; the key restarts it. */
  react?: { kind: 'giggle' | 'spin'; n: number } | null
  still?: boolean
}

const BODY: Record<string, { d: string; top: number; eyeY: number; width: number }> = {
  round: { d: 'M100 60 C140 60 150 92 150 118 C150 150 128 166 100 166 C72 166 50 150 50 118 C50 92 60 60 100 60 Z', top: 62, eyeY: 104, width: 46 },
  tall: { d: 'M100 40 C126 40 134 64 134 92 V140 C134 158 122 168 100 168 C78 168 66 158 66 140 V92 C66 64 74 40 100 40 Z', top: 42, eyeY: 86, width: 32 },
  pear: { d: 'M100 52 C118 52 124 70 124 86 C146 100 154 124 146 146 C138 166 118 170 100 170 C82 170 62 166 54 146 C46 124 54 100 76 86 C76 70 82 52 100 52 Z', top: 54, eyeY: 82, width: 24 },
  cloud: { d: 'M66 104 C56 92 66 72 84 76 C90 58 116 56 124 74 C142 70 154 88 144 104 C158 114 152 140 136 142 C132 160 110 166 100 156 C88 166 66 160 64 142 C46 138 44 112 66 104 Z', top: 62, eyeY: 104, width: 40 },
  bean: { d: 'M78 64 C102 50 138 60 144 90 C150 122 136 160 104 166 C76 172 54 150 58 122 C60 104 70 98 72 86 C72 76 72 68 78 64 Z', top: 58, eyeY: 100, width: 38 },
  box: { d: 'M60 70 Q60 60 70 60 H130 Q140 60 140 70 V156 Q140 166 130 166 H70 Q60 166 60 156 Z', top: 60, eyeY: 100, width: 44 },
}

export function CreatureArt({ look, awake = true, gaze = { x: 0, y: 0 }, react = null, still = false }: CreatureArtProps) {
  const uid = useId().replace(/:/g, '')
  const b = BODY[look.body] ?? BODY.round
  const colour = look.colour ?? 'lavender'
  const fill = `url(#creature-${uid})`
  const wobble: CSSProperties | undefined =
    react && !still
      ? { transformBox: 'fill-box', transformOrigin: '50% 100%', animation: react.kind === 'spin' ? 'realm-gear-spin 0.9s ease-in-out 1' : 'realm-sway 0.3s ease-in-out 4 alternate' }
      : undefined
  return (
    <g data-creature-art={look.body} data-awake={String(awake)}>
      <defs>
        <PatternDef id={`creature-${uid}`} colour={colour} size={18} />
      </defs>
      <ellipse cx="100" cy="176" rx="46" ry="6" fill={I.night} opacity="0.35" />
      <g key={react ? `${react.kind}-${String(react.n)}` : 'rest'} style={wobble}>
        <Wings kind={look.wings ?? NONE} fill={fill} still={still || !awake} />
        <Tail kind={look.tail ?? NONE} fill={fill} />
        <Ears kind={look.ears ?? NONE} fill={fill} top={b.top} />
        <path d={b.d} fill={fill} stroke={I.plum} strokeWidth="3" />
        <Eyes kind={look.eyes ?? 'two'} y={b.eyeY} width={b.width} awake={awake} gaze={gaze} />
        <path d={`M88 ${String(b.eyeY + 26)} Q100 ${String(b.eyeY + 36)} 112 ${String(b.eyeY + 26)}`} fill="none" stroke={I.plum} strokeWidth="3" strokeLinecap="round" />
        <circle cx={100 - b.width * 0.9} cy={b.eyeY + 22} r="5" fill={I.rose} opacity="0.55" />
        <circle cx={100 + b.width * 0.9} cy={b.eyeY + 22} r="5" fill={I.rose} opacity="0.55" />
        <Decoration kind={look.decoration ?? NONE} top={b.top} eyeY={b.eyeY} />
      </g>
    </g>
  )
}

function Eyes({ kind, y, width, awake, gaze }: { kind: string; y: number; width: number; awake: boolean; gaze: { x: number; y: number } }) {
  const xs = kind === 'one' ? [100] : kind === 'three' ? [100 - width * 0.7, 100, 100 + width * 0.7] : [100 - width * 0.5, 100 + width * 0.5]
  const r = kind === 'one' ? 14 : kind === 'tiny' ? 4.5 : kind === 'three' ? 7 : 9
  const look = { x: gaze.x * r * 0.35, y: gaze.y * r * 0.35 }
  return (
    <g data-eyes={kind}>
      {xs.map((x) =>
        awake ? (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill={I.cream} stroke={I.plum} strokeWidth="2" />
            <circle cx={x + look.x} cy={y + look.y} r={r * 0.5} fill={I.night} />
            <circle cx={x + look.x - r * 0.18} cy={y + look.y - r * 0.2} r={r * 0.16} fill={I.cream} />
            {kind === 'sleepy' ? <path d={`M${String(x - r)} ${String(y)} A${String(r)} ${String(r)} 0 0 1 ${String(x + r)} ${String(y)} Z`} fill={I.dusk} /> : null}
            {kind === 'sparkly' ? <path d={`M${String(x + r * 0.9)} ${String(y - r * 1.2)} l2 4 l4 1 l-4 1 l-2 4 l-2 -4 l-4 -1 l4 -1 Z`} fill={I.glow} /> : null}
          </g>
        ) : (
          <path key={x} d={`M${String(x - r)} ${String(y)} Q${String(x)} ${String(y + r * 0.6)} ${String(x + r)} ${String(y)}`} fill="none" stroke={I.plum} strokeWidth="3" strokeLinecap="round" />
        ),
      )}
    </g>
  )
}

function Ears({ kind, fill, top }: { kind: string; fill: string; top: number }) {
  const t = top + 6
  switch (kind) {
    case 'pointy':
      return <path d={`M72 ${String(t + 8)} L66 ${String(t - 22)} L88 ${String(t)} Z M128 ${String(t + 8)} L134 ${String(t - 22)} L112 ${String(t)} Z`} fill={fill} stroke={I.plum} strokeWidth="2.5" strokeLinejoin="round" />
    case 'round':
      return (
        <g fill={fill} stroke={I.plum} strokeWidth="2.5">
          <circle cx="72" cy={t} r="14" />
          <circle cx="128" cy={t} r="14" />
        </g>
      )
    case 'floppy':
      return <path d={`M70 ${String(t + 4)} C52 ${String(t + 4)} 44 ${String(t + 30)} 52 ${String(t + 46)} C62 ${String(t + 36)} 70 ${String(t + 20)} 78 ${String(t + 10)} Z M130 ${String(t + 4)} C148 ${String(t + 4)} 156 ${String(t + 30)} 148 ${String(t + 46)} C138 ${String(t + 36)} 130 ${String(t + 20)} 122 ${String(t + 10)} Z`} fill={fill} stroke={I.plum} strokeWidth="2.5" />
    case 'antennae':
      return (
        <g>
          <path d={`M88 ${String(t)} C84 ${String(t - 20)} 76 ${String(t - 30)} 72 ${String(t - 34)} M112 ${String(t)} C116 ${String(t - 20)} 124 ${String(t - 30)} 128 ${String(t - 34)}`} fill="none" stroke={I.plum} strokeWidth="3" strokeLinecap="round" />
          <circle cx="72" cy={t - 36} r="6" fill={I.glow} stroke={I.plum} strokeWidth="2" />
          <circle cx="128" cy={t - 36} r="6" fill={I.glow} stroke={I.plum} strokeWidth="2" />
        </g>
      )
    case 'bunny':
      return <path d={`M82 ${String(t + 6)} C74 ${String(t - 20)} 76 ${String(t - 44)} 86 ${String(t - 46)} C94 ${String(t - 44)} 96 ${String(t - 16)} 92 ${String(t + 4)} Z M118 ${String(t + 6)} C126 ${String(t - 20)} 124 ${String(t - 44)} 114 ${String(t - 46)} C106 ${String(t - 44)} 104 ${String(t - 16)} 108 ${String(t + 4)} Z`} fill={fill} stroke={I.plum} strokeWidth="2.5" />
    default:
      return null
  }
}

function Wings({ kind, fill, still }: { kind: string; fill: string; still: boolean }) {
  if (kind === NONE) return null
  const flap: CSSProperties | undefined = still ? undefined : { transformBox: 'fill-box', animation: 'realm-wing-flap 1.6s ease-in-out infinite alternate' }
  const shape: Record<string, string> = {
    butterfly: 'M58 100 C30 70 14 82 20 104 C12 124 36 134 58 118 Z',
    feather: 'M58 96 C38 84 18 90 14 104 C26 104 30 110 22 118 C34 118 40 122 34 130 C46 128 56 118 58 110 Z',
    bee: 'M60 98 C44 80 26 82 26 96 C26 108 44 110 60 106 Z',
    leaf: 'M58 104 C40 76 18 84 16 100 C18 116 40 124 58 110 Z',
    paper: 'M58 92 L18 82 L30 104 L18 124 L58 112 Z',
  }
  const d = shape[kind]
  if (!d) return null
  const wingFill = kind === 'bee' ? I.glass : kind === 'paper' ? I.cream : fill
  return (
    <g data-wings={kind} opacity={0.95}>
      <g style={flap ? { ...flap, transformOrigin: '100% 50%' } : undefined}>
        <path d={d} fill={wingFill} stroke={I.plum} strokeWidth="2" opacity={kind === 'bee' ? 0.8 : 1} />
      </g>
      <g transform="translate(200 0) scale(-1 1)">
        <g style={flap ? { ...flap, transformOrigin: '100% 50%' } : undefined}>
          <path d={d} fill={wingFill} stroke={I.plum} strokeWidth="2" opacity={kind === 'bee' ? 0.8 : 1} />
        </g>
      </g>
    </g>
  )
}

function Tail({ kind, fill }: { kind: string; fill: string }) {
  switch (kind) {
    case 'fluffy':
      return <path d="M142 150 C160 146 170 128 164 116 C174 118 182 132 176 146 C184 150 180 166 166 164 C160 172 146 168 142 158 Z" fill={fill} stroke={I.plum} strokeWidth="2.5" />
    case 'curly':
      return <path d="M140 152 C160 156 172 140 166 128 C160 118 146 124 150 134 C154 142 162 136 160 130" fill="none" stroke={I.plum} strokeWidth="5" strokeLinecap="round" />
    case 'fishy':
      return <path d="M140 150 L170 132 C172 146 172 158 170 172 Z" fill={fill} stroke={I.plum} strokeWidth="2.5" strokeLinejoin="round" />
    case 'spring':
      return <path d="M140 150 L150 140 L156 156 L164 142 L170 158 L178 146" fill="none" stroke={I.plum} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    case 'leafy':
      return (
        <g>
          <path d="M140 154 C152 160 160 156 164 150" fill="none" stroke={I.plum} strokeWidth="3" />
          <path d="M162 150 C172 134 186 136 186 146 C184 156 172 160 162 150 Z" fill={I.copper} stroke={I.plum} strokeWidth="2" />
        </g>
      )
    default:
      return null
  }
}

function Decoration({ kind, top, eyeY }: { kind: string; top: number; eyeY: number }) {
  switch (kind) {
    case 'hat':
      return (
        <g data-decoration="hat">
          <rect x="80" y={top - 30} width="40" height="30" rx="3" fill={I.violetDeep} stroke={I.plum} strokeWidth="2" />
          <rect x="70" y={top - 4} width="60" height="7" rx="3" fill={I.violetDeep} />
          <rect x="80" y={top - 12} width="40" height="5" fill={I.copper} />
        </g>
      )
    case 'bow-tie':
      return <path data-decoration="bow-tie" d={`M100 ${String(eyeY + 46)} L82 ${String(eyeY + 36)} V${String(eyeY + 56)} Z M100 ${String(eyeY + 46)} L118 ${String(eyeY + 36)} V${String(eyeY + 56)} Z`} fill={I.copper} stroke={I.plum} strokeWidth="2" />
    case 'crown':
      return (
        <g data-decoration="crown">
          {[78, 92, 108, 122].map((x, k) => (
            <circle key={x} cx={x} cy={top + (k === 0 || k === 3 ? 6 : 0)} r="8" fill={k % 2 ? I.glow : I.rose} stroke={I.plum} strokeWidth="1.5" />
          ))}
        </g>
      )
    case 'scarf':
      return <path data-decoration="scarf" d={`M70 ${String(eyeY + 40)} Q100 ${String(eyeY + 54)} 130 ${String(eyeY + 40)} L132 ${String(eyeY + 50)} Q100 ${String(eyeY + 64)} 68 ${String(eyeY + 50)} Z M118 ${String(eyeY + 50)} L124 ${String(eyeY + 76)} L112 ${String(eyeY + 74)} L110 ${String(eyeY + 54)} Z`} fill={I.copper} stroke={I.plum} strokeWidth="2" />
    case 'lantern':
      return (
        <g data-decoration="lantern">
          <path d={`M150 ${String(eyeY + 20)} V${String(eyeY + 34)}`} stroke={I.plum} strokeWidth="2" />
          <rect x="142" y={eyeY + 34} width="16" height="20" rx="4" fill={I.amberLight} stroke={I.copperDark} strokeWidth="2" />
          <circle cx="150" cy={eyeY + 44} r="10" fill={I.glow} opacity="0.3" />
        </g>
      )
    default:
      return null
  }
}

/** A small, still creature for the shelf and the crate. */
export function CreatureThumb({ look, size = 64 }: { look: CreatureLook; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 200 200" className="overflow-visible">
      <CreatureArt look={look} still />
    </svg>
  )
}
