import type { CSSProperties } from "react";

import { CRYPT_INK as I } from "../../content/palette";

/** Wing plates flutter at 2.4 s per cycle (inside the 2–8 s rule). */
export const WING_CYCLE_S = 2.4;

export interface Crossing {
  lane: "L2" | "L4" | "L5";
  /** Height on the 1600×900 artboard. */
  y: number;
  scale: number;
  /** One crossing, 5 to 8 s (D35). */
  seconds: number;
  /** 1: left to right, -1: right to left. */
  dir: 1 | -1;
  /** Seconds after the reveal starts (design 5.3.6: from 0.8 s). */
  delay: number;
}

/** Six crossings in three depth lanes, three each way: L2 smaller and slower, L5 larger and faster. */
export const CROSSINGS: readonly Crossing[] = [
  { lane: "L2", y: 250, scale: 0.55, seconds: 8, dir: 1, delay: 0.8 },
  { lane: "L4", y: 400, scale: 0.85, seconds: 6.5, dir: 1, delay: 0.95 },
  { lane: "L5", y: 520, scale: 1.15, seconds: 5.2, dir: 1, delay: 1.1 },
  { lane: "L5", y: 490, scale: 1.15, seconds: 5.5, dir: -1, delay: 0.85 },
  { lane: "L4", y: 360, scale: 0.85, seconds: 6.8, dir: -1, delay: 1.0 },
  { lane: "L2", y: 215, scale: 0.55, seconds: 7.6, dir: -1, delay: 1.2 },
];
/** In lite, three birds cross: one per lane, both directions. */
export const LITE_CROSSINGS = [0, 4, 2] as const;
/** When the last crossing has finished (seconds after the reveal starts). */
export const CROSSING_END_S = Math.max(...CROSSINGS.map((c) => c.delay + c.seconds));

export interface SongbirdProps {
  /** Wing plates flutter (they stay folded when perched or still). */
  flying: boolean;
  /** Faces left when -1. */
  dir?: 1 | -1;
}

/** One small brass mechanical songbird: body, two wing plates, a tail and a little key on its back. */
export function Songbird({ flying, dir = 1 }: SongbirdProps) {
  const wing = (delay: number): CSSProperties => ({
    transformOrigin: "0px -4px",
    transformBox: "view-box",
    ...(flying ? { animation: `crypt-bird-wing ${String(WING_CYCLE_S / 2)}s ease-in-out ${String(delay)}s infinite alternate` } : {}),
  });
  return (
    <g data-songbird={flying ? "flying" : "perched"} transform={dir === -1 ? "scale(-1 1)" : undefined}>
      <path d="M-18 2 L-30 -4 L-28 6 Z" fill={I.bronze} />
      <path d="M-20 0 C-18 -10 4 -12 12 -6 C18 -2 16 8 6 10 C-6 12 -18 8 -20 0 Z" fill={I.brass} stroke={I.bronze} strokeWidth="1.4" />
      <circle cx="10" cy="-4" r="2.2" fill={I.navy} />
      <path d="M16 -3 L22 -1 L16 1 Z" fill={I.amberLight} />
      <g style={wing(0)}>
        <path d={flying ? "M-4 -4 L-14 -20 L4 -8 Z" : "M-6 -2 L-16 2 L4 2 Z"} fill={I.bronze} stroke={I.brass} strokeWidth="1" />
      </g>
      <g style={wing(0.15)}>
        <path d={flying ? "M0 -4 L-6 -22 L8 -8 Z" : "M-2 0 L-12 4 L6 3 Z"} fill={I.brass} stroke={I.bronze} strokeWidth="1" />
      </g>
      <path d="M-6 -9 v-5 m-3 -1 h6" stroke={I.gold} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

export interface CrossingBirdsProps {
  lite: boolean;
}

/**
 * The songbird crossing of the first-entry reveal (design 5.3.6, REQ-R13-20): each bird
 * crosses once, then the crossing is removed. A one-time cinematic beat, never ambient motion;
 * the caller renders it only after a first-entry cinematic and never under Still scene.
 */
export function CrossingBirds({ lite }: CrossingBirdsProps) {
  const list = lite ? LITE_CROSSINGS.map((i) => CROSSINGS[i]) : CROSSINGS;
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" data-crossing-birds={list.length} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      {list.map((c, i) => (
        <g
          key={`cross-${String(i)}`}
          data-lane={c.lane}
          style={{ "--cross": `${String(c.dir * 1800)}px`, animation: `crypt-bird-cross ${String(c.seconds)}s ease-in-out ${String(c.delay)}s 1 both` } as CSSProperties}
        >
          <g transform={`translate(${String(c.dir === 1 ? -100 : 1700)} ${String(c.y)}) scale(${String(c.scale)})`}>
            <Songbird flying dir={c.dir} />
          </g>
        </g>
      ))}
    </svg>
  );
}
