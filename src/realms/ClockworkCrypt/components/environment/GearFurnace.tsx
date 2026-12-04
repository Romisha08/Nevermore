import type { CSSProperties } from "react";

import { CRYPT_INK as I } from "../../content/palette";
import { GEAR_FURNACE } from "./geometry";

const { gear: G, mouth: M } = GEAR_FURNACE;

function teeth(cx: number, cy: number, r: number, n: number, w: number, h: number, fill: string) {
  return Array.from({ length: n }, (_, k) => (
    <rect key={`t-${String(k)}`} x={cx - w / 2} y={cy - r - h + 2} width={w} height={h} rx="1.5" fill={fill} transform={`rotate(${String((k / n) * 360)} ${String(cx)} ${String(cy)})`} />
  ));
}

export interface StructureProps {
  /** Ambient loops may run (false under Still scene and reduced motion). */
  animate: boolean;
  /** The activity is done: its structure shows its restored state. */
  done: boolean;
}

/**
 * Repair the Gears: the Gear Furnace. A big brass gear set into the stopped machine, with a
 * glowing gear symbol at its hub, and an arched furnace mouth glowing warm amber below the
 * sockets. The gear stays still until the machine runs (level 0 is still), then turns once per
 * 80 s. Copper and amber emphasis.
 */
export function GearFurnace({ animate, done }: StructureProps) {
  const spin: CSSProperties = {
    transformOrigin: `${String(G.x)}px ${String(G.y)}px`,
    transformBox: "view-box",
    ...(animate && done ? { animation: "realm-gear-spin 80s linear infinite" } : {}),
  };
  const midX = (M.x0 + M.x1) / 2;
  return (
    <g data-crypt-marker="repair-the-gears" data-structure="gear-furnace">
      <circle cx={midX} cy={620} r={150} fill="url(#crypt-furnace-halo)" className={animate ? "animate-flicker" : ""} />
      {/* The furnace mouth: a riveted bronze arch with a glowing fire behind an iron grate. */}
      <path d={`M${String(M.x0)} ${String(M.y1)} V670 A54 22 0 0 1 ${String(M.x1)} 670 V${String(M.y1)} Z`} fill={I.bronze} stroke={I.brass} strokeWidth="3" />
      <path d={`M${String(M.x0 + 12)} ${String(M.y1)} V674 A42 15 0 0 1 ${String(M.x1 - 12)} 674 V${String(M.y1)} Z`} fill="url(#crypt-furnace-fire)" />
      <path d={`M${String(M.x0 + 14)} ${String(M.y1 - 12)} h${String(M.x1 - M.x0 - 28)}`} stroke={I.amberLight} strokeWidth="4" strokeLinecap="round" />
      {[660, 676, 692, 708, 724].map((x) => (
        <path key={`bar-${String(x)}`} d={`M${String(x)} 670 V${String(M.y1)}`} stroke={I.navy} strokeWidth="3" />
      ))}
      {[M.x0 + 6, midX, M.x1 - 6].map((x, k) => (
        <circle key={`rv-${String(k)}`} cx={x} cy={k === 1 ? M.y0 + 2 : 668} r="2.4" fill={I.gold} />
      ))}
      {/* The big gear: copper teeth, a brass rim, spokes and a dark inner ring. */}
      <g data-gear-turning={String(animate && done)} style={spin}>
        {teeth(G.x, G.y, G.r, 16, 9, 10, I.copper)}
        <circle cx={G.x} cy={G.y} r={G.r} fill={I.brass} stroke={I.bronze} strokeWidth="3" />
        <circle cx={G.x} cy={G.y} r={G.r - 9} fill={I.navy} stroke={I.bronze} strokeWidth="2" />
        {[0, 60, 120].map((a) => (
          <rect key={`sp-${String(a)}`} x={G.x - 4} y={G.y - G.r + 9} width="8" height={(G.r - 9) * 2} rx="3" fill={I.bronze} transform={`rotate(${String(a)} ${String(G.x)} ${String(G.y)})`} />
        ))}
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2;
          return <circle key={`gr-${String(k)}`} cx={G.x + Math.cos(a) * (G.r - 4.5)} cy={G.y + Math.sin(a) * (G.r - 4.5)} r="1.8" fill={I.gold} />;
        })}
      </g>
      {/* The glowing gear symbol at the hub. */}
      <circle cx={G.x} cy={G.y} r={24} fill="url(#crypt-furnace-halo)" />
      <circle cx={G.x} cy={G.y} r={16} fill={I.amberLight} stroke={I.copper} strokeWidth="3" />
      {teeth(G.x, G.y, 8, 8, 4, 5, I.bronze)}
      <circle cx={G.x} cy={G.y} r={8} fill={I.bronze} />
      <circle cx={G.x} cy={G.y} r={3} fill={I.amberLight} />
    </g>
  );
}
