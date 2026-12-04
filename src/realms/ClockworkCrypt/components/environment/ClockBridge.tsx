import { CRYPT_INK as I } from "../../content/palette";
import { BRIDGE_GAP, CLOCK_BRIDGE as B } from "./geometry";
import type { StructureProps } from "./GearFurnace";

/** One tall teal-and-brass clock pillar with a pointed spire and a small lit clock face. */
function ClockPillar({ x0, x1 }: { x0: number; x1: number }) {
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  return (
    <g data-structure-part="clock-pillar">
      <path d={`M${String(cx)} ${String(B.spire)} L${String(x1 - 4)} ${String(B.clock - B.clockR - 2)} H${String(x0 + 4)} Z`} fill={I.teal} stroke={I.brass} strokeWidth="2.5" />
      <rect x={x0} y={B.clock - B.clockR - 4} width={w} height={B.bottom - B.clock + B.clockR + 4} rx="3" fill={I.teal} stroke={I.brass} strokeWidth="3" />
      {[560, 600, 640].map((y) => (
        <rect key={`band-${String(y)}`} x={x0 - 2} y={y} width={w + 4} height="6" rx="2" fill={I.brass} />
      ))}
      <rect x={cx - 5} y={B.clock + B.clockR + 8} width="10" height="46" rx="5" fill={I.navy} stroke={I.bronze} strokeWidth="1.5" />
      <circle cx={cx} cy={B.clock} r={B.clockR + 8} fill="url(#crypt-bridge-halo)" />
      <circle cx={cx} cy={B.clock} r={B.clockR} fill={I.moon} stroke={I.brass} strokeWidth="4" />
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return <circle key={`tick-${String(k)}`} cx={cx + Math.cos(a) * (B.clockR - 5)} cy={B.clock + Math.sin(a) * (B.clockR - 5)} r={k % 3 ? 1 : 1.8} fill={I.navy} />;
      })}
      <path d={`M${String(cx)} ${String(B.clock)} V${String(B.clock - 13)} M${String(cx)} ${String(B.clock)} L${String(cx + 9)} ${String(B.clock + 4)}`} stroke={I.navy} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={cx} cy={B.clock} r="2.5" fill={I.bronze} />
    </g>
  );
}

/**
 * The Number Bridge: the Clock Bridge. Two clock pillars frame the deck gap like a gateway,
 * joined by a brass lintel. A bright lantern stands at the starting point, three glowing tiles
 * on the deck lead back to the gap, and dashed empty frames sit in the gap until the bridge is
 * mended. The tiles carry 1, 2 and 3 dots, not digits, because the task 4.1 review keeps digits
 * off the bridge. Teal and gold emphasis. Idle: the lantern, the tile glow and the empty frames
 * breathe softly (three opacity loops).
 */
export function ClockBridge({ animate, done }: StructureProps) {
  const L = B.lantern;
  const frameW = (BRIDGE_GAP.x1 - BRIDGE_GAP.x0 - 16) / 3;
  const y = B.tileY;
  return (
    <g data-crypt-marker="number-bridge" data-structure="clock-bridge">
      <rect x={847} y={B.lintel.y0} width={1011 - 847} height={B.lintel.y1 - B.lintel.y0} rx="3" fill={I.brass} stroke={I.bronze} strokeWidth="1.5" />
      {[880, 929, 978].map((x) => (
        <circle key={`lr-${String(x)}`} cx={x} cy={(B.lintel.y0 + B.lintel.y1) / 2} r="2" fill={I.gold} />
      ))}
      {B.pillars.map((p, i) => (
        <ClockPillar key={`pillar-${String(i)}`} x0={p.x0} x1={p.x1} />
      ))}
      {done ? null : (
        <g data-structure-part="empty-frames" className={animate ? "animate-flicker" : ""}>
          {[0, 1, 2].map((k) => (
            <rect key={`frame-${String(k)}`} data-structure-part="empty-frame" x={BRIDGE_GAP.x0 + 4 + k * (frameW + 4)} y={BRIDGE_GAP.top - 12} width={frameW} height="14" rx="3" fill="none" stroke={I.amberLight} strokeWidth="2" strokeDasharray="5 4" />
          ))}
        </g>
      )}
      {/* The tiles' warm glow, one soft loop for all three. */}
      <g className={animate ? "animate-flicker" : ""} style={{ animationDelay: "-1s" }}>
        {B.tiles.map((x) => (
          <rect key={`glow-${String(x)}`} x={x - 4} y={y - 6} width={B.tileW + 8} height="20" rx="6" fill={I.amberLight} opacity="0.35" />
        ))}
      </g>
      {B.tiles.map((x, k) => (
        <g key={`tile-${String(x)}`} data-structure-part="bridge-tile" data-dots={k + 1}>
          <rect x={x} y={y} width={B.tileW} height="14" rx="3" fill={I.teal} stroke={I.gold} strokeWidth="2" />
          {Array.from({ length: k + 1 }, (_, d) => (
            <circle key={`dot-${String(d)}`} cx={x + B.tileW / 2 + (d - k / 2) * 7} cy={y + 7} r="2.4" fill={I.amberLight} />
          ))}
        </g>
      ))}
      {/* The starting lantern: a warm halo, a brass cap and base, a glass with a flame. */}
      <circle cx={L.x} cy={L.y - 6} r={44} fill="url(#crypt-lantern-halo)" className={animate ? "animate-flicker" : ""} />
      <path d={`M${String(L.x - 11)} ${String(L.y - 18)} h22 l-5 -8 h-12 Z`} fill={I.brass} stroke={I.bronze} strokeWidth="1.5" />
      <circle cx={L.x} cy={L.y - 28} r="3" fill={I.brass} />
      <rect x={L.x - 9} y={L.y - 18} width="18" height="26" rx="3" fill={I.amber} stroke={I.brass} strokeWidth="2" />
      <path d={`M${String(L.x)} ${String(L.y + 3)} q-6 -7 0 -16 q6 9 0 16 Z`} fill={I.amberLight} />
      <rect x={L.x - 12} y={L.y + 8} width="24" height="6" rx="2" fill={I.brass} stroke={I.bronze} strokeWidth="1.5" />
    </g>
  );
}
