import type { CSSProperties, ReactNode } from "react";

import { CRYPT_INK as I } from "../../content/palette";
import type { StructureProps } from "./GearFurnace";
import { GOLDEN_SCALE as S } from "./geometry";

/** A hanging pan with its three chains, from the beam end down to the pan rim. */
function Pan({ cx, children }: { cx: number; children: ReactNode }) {
  const half = S.panW / 2;
  return (
    <g data-structure-part="scale-pan">
      <path d={`M${String(cx)} ${String(S.beamY + 4)} L${String(cx - half + 4)} ${String(S.panY)} M${String(cx)} ${String(S.beamY + 4)} V${String(S.panY)} M${String(cx)} ${String(S.beamY + 4)} L${String(cx + half - 4)} ${String(S.panY)}`} stroke={I.bronze} strokeWidth="2" strokeDasharray="4 2" />
      {children}
      <path d={`M${String(cx - half)} ${String(S.panY)} H${String(cx + half)} Q${String(cx)} ${String(S.panY + 30)} ${String(cx - half)} ${String(S.panY)} Z`} fill={I.copper} stroke={I.gold} strokeWidth="2.5" />
      <path d={`M${String(cx - half + 6)} ${String(S.panY + 3)} H${String(cx + half - 6)}`} stroke={I.amberLight} strokeOpacity="0.6" strokeWidth="1.5" />
    </g>
  );
}

/** A small brass weight with a gold band and a ring on top. */
function Weight({ x, w, h }: { x: number; w: number; h: number }) {
  return (
    <g data-structure-part="weight">
      <circle cx={x} cy={S.panY - h - 3} r="3" fill="none" stroke={I.gold} strokeWidth="1.8" />
      <path d={`M${String(x - w / 2)} ${String(S.panY)} L${String(x - w / 2 + 3)} ${String(S.panY - h)} H${String(x + w / 2 - 3)} L${String(x + w / 2)} ${String(S.panY)} Z`} fill={I.bronze} stroke={I.brass} strokeWidth="1.5" />
      <rect x={x - w / 2 + 2} y={S.panY - h / 2 - 1.5} width={w - 4} height="3" fill={I.gold} />
    </g>
  );
}

/**
 * The Balancing Machine: the Golden Scale. A large brass balance on the ledge plate, its beam
 * pivoting on an illuminated clock dial, two hanging pans with brass weights in balance (two
 * small against one large). Idle motion: the beam rocks gently by 1.5°. Gold emphasis.
 */
export function GoldenScale({ animate }: StructureProps) {
  const left = S.x - S.panDx;
  const right = S.x + S.panDx;
  const P = S.plinth;
  const rock = {
    transformOrigin: `${String(S.x)}px ${String(S.beamY)}px`,
    transformBox: "view-box",
    "--sway": "1.5deg",
  } as CSSProperties;
  return (
    <g data-crypt-marker="balancing-machine" data-structure="golden-scale">
      <circle cx={S.x} cy={S.beamY + 30} r={120} fill="url(#crypt-scale-halo)" />
      {/* The plinth on the ledge plate and the fluted post. */}
      <rect x={P.x0} y={P.y0} width={P.x1 - P.x0} height={P.y1 - P.y0} rx="4" fill={I.bronze} stroke={I.brass} strokeWidth="2.5" />
      <rect x={P.x0 + 10} y={P.y0 - 8} width={P.x1 - P.x0 - 20} height="9" rx="3" fill={I.brass} />
      <rect x={S.x - 8} y={S.beamY} width="16" height={P.y0 - 8 - S.beamY} rx="4" fill={I.brass} stroke={I.bronze} strokeWidth="2" />
      {[330, 370, 410].map((y) => (
        <rect key={`ring-${String(y)}`} x={S.x - 11} y={y} width="22" height="6" rx="2" fill={I.gold} />
      ))}
      {/* The beam, the pans and the weights rock together round the dial's pivot. */}
      <g data-structure-part="scale-beam" className={animate ? "animate-realm-sway" : ""} style={rock}>
        <rect x={S.x - S.beamHalf} y={S.beamY - 5} width={S.beamHalf * 2} height="10" rx="5" fill={I.gold} stroke={I.bronze} strokeWidth="2" />
        {[left, right].map((x) => (
          <circle key={`end-${String(x)}`} cx={x} cy={S.beamY} r="6" fill={I.brass} stroke={I.bronze} strokeWidth="2" />
        ))}
        <Pan cx={left}>
          <Weight x={left - 10} w={16} h={14} />
          <Weight x={left + 10} w={16} h={14} />
        </Pan>
        <Pan cx={right}>
          <Weight x={right} w={24} h={22} />
        </Pan>
      </g>
      {/* The illuminated central clock dial, with a small spire on top. */}
      <path d={`M${String(S.x)} 224 L${String(S.x + 6)} ${String(S.beamY - S.dialR - 1)} H${String(S.x - 6)} Z`} fill={I.brass} />
      <circle cx={S.x} cy={S.beamY} r={S.dialR + 14} fill="url(#crypt-scale-halo)" />
      <circle cx={S.x} cy={S.beamY} r={S.dialR} fill="url(#crypt-scale-dial)" stroke={I.brass} strokeWidth="5" />
      <circle cx={S.x} cy={S.beamY} r={S.dialR - 7} fill="none" stroke={I.bronze} strokeWidth="1.2" />
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return (
          <path
            key={`dt-${String(k)}`}
            d={`M${String(S.x + Math.cos(a) * (S.dialR - 3))} ${String(S.beamY + Math.sin(a) * (S.dialR - 3))} L${String(S.x + Math.cos(a) * (S.dialR - (k % 3 ? 6 : 9)))} ${String(S.beamY + Math.sin(a) * (S.dialR - (k % 3 ? 6 : 9)))}`}
            stroke={I.navy}
            strokeWidth={k % 3 ? 1.4 : 2.4}
          />
        );
      })}
      <path d={`M${String(S.x)} ${String(S.beamY)} V${String(S.beamY - 19)} M${String(S.x)} ${String(S.beamY)} L${String(S.x + 12)} ${String(S.beamY + 6)}`} stroke={I.navy} strokeWidth="3" strokeLinecap="round" />
      <circle cx={S.x} cy={S.beamY} r="4" fill={I.bronze} />
    </g>
  );
}
