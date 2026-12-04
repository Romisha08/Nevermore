import type { CSSProperties } from 'react'

import { ATH_INK as I } from '../../content/palette'
import { Glow } from '../art/libraryKit'
import { ringPath } from '../art/ring'
import { Picture } from '../../content/pictures/Picture'
import { Pedestal } from './Pedestal'
import { Statue } from './Statue'

export interface FloorProps {
  /** Letter Hunt done: the scattered manuscripts are tidied away. */
  tidy: boolean
  /** Words Come Alive done: little word creatures float above the books. */
  creatures: boolean
  /** The finale has played: the dais glows warm. */
  awake: boolean
  animate: boolean
  fade: string
}

/**
 * L4: the round stone floor, the raised dais with the three pedestals that
 * hold the activity books, and the brass stand where Professor Quill
 * perches. Decorative: the books' buttons sit on top.
 */
export function Floor({ tidy, creatures, awake, animate, fade }: FloorProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="ath-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.stoneShadow} />
          <stop offset="1" stopColor={I.stone} />
        </linearGradient>
      </defs>
      <path d={`${ringPath(-100, 1700, 690)} L1700 1000 L-100 1000 Z`} fill="url(#ath-floor)" />
      {/* Flagstones: rings bowing toward us, and joints running to the centre */}
      {[720, 770, 840].map((y) => (
        <path key={`flag-${String(y)}`} d={ringPath(-100, 1700, y)} stroke={I.stoneShadow} strokeWidth="3" fill="none" opacity="0.8" />
      ))}
      {Array.from({ length: 15 }, (_, i) => {
        const x = -300 + i * 157
        return <path key={`joint-${String(i)}`} d={`M${String(800 + (x - 800) * 0.42)} 696 L${String(x)} 900`} stroke={I.stoneShadow} strokeWidth="2.5" opacity="0.7" />
      })}
      {/* A turquoise sigil inlaid in the floor, echoing the window */}
      <ellipse cx="800" cy="810" rx="330" ry="52" fill="none" stroke={I.sigil} strokeWidth="3" opacity="0.35" />
      <ellipse cx="800" cy="810" rx="250" ry="38" fill="none" stroke={I.sigil} strokeWidth="2" opacity="0.25" strokeDasharray="14 10" />
      {/* The raised dais in front of the doorway */}
      {awake ? <Glow x={800} y={660} r={300} colour={I.glow} strength={0.4} /> : null}
      <path d="M560 690 Q800 650 1040 690 L1052 718 Q800 684 548 718 Z" fill={I.stoneLight} />
      <path d="M548 718 Q800 684 1052 718 L1052 740 Q800 708 548 740 Z" fill={I.stone} />
      <path d="M560 690 Q800 650 1040 690" fill="none" stroke={I.gold} strokeWidth="2" opacity="0.5" />
      <Pedestal x={800} top={446} base={690} w={72} colour={I.sigil} />
      <Pedestal x={665} top={714} base={846} w={100} colour={I.amberLight} />
      <Pedestal x={935} top={714} base={846} w={100} colour={I.rose} />
      {/* Quill's brass bracket, reaching out from the right shelves above the storybook */}
      <path d="M1168 470 H915" stroke={I.gold} strokeWidth="7" strokeLinecap="round" />
      <path d="M1168 530 Q1040 520 1000 470" fill="none" stroke={I.gold} strokeWidth="4" />
      <circle cx="915" cy="470" r="6" fill={I.amberLight} />
      <Statue />
      {tidy ? null : <Manuscripts />}
      <WordCreatures show={creatures} animate={animate} fade={fade} />
    </svg>
  )
}

/** Old manuscripts lying open on the floor while the library sleeps. */
function Manuscripts() {
  return (
    <g data-empty-books="">
      {[
        [470, 790, -10],
        [1130, 800, 12],
      ].map(([x, y, r]) => (
        <g key={`ms-${String(x)}`} transform={`rotate(${String(r)} ${String(x)} ${String(y)})`}>
          <path d={`M${String(x)} ${String(y)} c-16 -9 -36 -9 -50 -2 v18 c14 -7 34 -7 50 2 Z`} fill={I.paperDark} />
          <path d={`M${String(x)} ${String(y)} c16 -9 36 -9 50 -2 v18 c-14 -7 -34 -7 -50 2 Z`} fill={I.paperMid} />
        </g>
      ))}
    </g>
  )
}

const CREATURES: readonly (readonly [string, number, number, number])[] = [
  ['star', 590, 420, 0],
  ['boat', 540, 350, 1.6],
  ['flower', 630, 330, 3.1],
]

/** Words Come Alive done: small glowing creatures made of words drift above the books. */
function WordCreatures({ show, animate, fade }: { show: boolean; animate: boolean; fade: string }) {
  return (
    <g data-word-creatures={String(show)} style={{ opacity: show ? 1 : 0, transition: fade }}>
      {show
        ? CREATURES.map(([name, x, y, delay]) => (
            <g key={name} transform={`translate(${String(x - 20)} ${String(y - 20)})`}>
              <circle cx="20" cy="20" r="28" fill={I.sigil} opacity="0.18" />
              <g className={animate ? 'animate-realm-bob-slow' : undefined} style={{ '--bob': '-10px', animationDelay: `${String(-delay)}s` } as CSSProperties}>
                <Picture name={name} size={40} />
              </g>
            </g>
          ))
        : null}
    </g>
  )
}
