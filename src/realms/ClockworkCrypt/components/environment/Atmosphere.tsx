import { artBox } from "@ui/ParallaxStage";

import { CRYPT_INK as I } from "../../content/palette";
import { DIGIT_PATHS, NUMERAL_SPOTS } from "./digits";

/** The steam vents in the L6 rails. */
const VENTS = [
  { x: 351, y: 812 },
  { x: 1203, y: 812 },
  { x: 782, y: 812 },
];

export interface SteamProps {
  /** How many puffs may rise (0 under Still scene). */
  count: number;
}

/** Soft steam rising from the rail vents (the `steam-rise` keyframe, at most 3 puffs). */
export function Steam({ count }: SteamProps) {
  return (
    <div aria-hidden="true" data-steam={count} className="pointer-events-none absolute inset-0">
      {VENTS.slice(0, count).map((v, i) => (
        <div
          key={`steam-${String(i)}`}
          className="animate-steam-rise absolute rounded-full"
          style={{ ...artBox(v.x - 34, v.y - 80, 68, 80), background: `radial-gradient(closest-side, ${I.ghost}, transparent)`, opacity: 0.4, animationDelay: `${String(-i * 2)}s` }}
        />
      ))}
    </div>
  );
}

export interface FogProps {
  band: "valley" | "low";
}

/** A slow gradient fog band (35–70 s drift, the approved exception). */
export function Fog({ band }: FogProps) {
  const valley = band === "valley";
  return (
    <div aria-hidden="true" data-fog={band} className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="animate-fog-drift absolute"
        style={{
          left: "-20%",
          width: "140%",
          top: valley ? "52%" : "84%",
          height: valley ? "18%" : "16%",
          opacity: valley ? 0.3 : 0.22,
          background: `linear-gradient(to bottom, transparent, ${valley ? I.mist : I.moon}, transparent)`,
          animationDelay: valley ? "0s" : "-22s",
        }}
      />
    </div>
  );
}

export interface NumeralsProps {
  count: number;
  /** Under Still scene: three static glints instead. */
  still: boolean;
  /** First-entry reveal: the numerals fade in one by one from 1.2 s (design 5.3.6). */
  reveal?: boolean;
}

/** Glowing digits rising over the valley sides (design §5.3.2). Decorative; never an answer. */
export function FloatingNumerals({ count, still, reveal = false }: NumeralsProps) {
  const spots = still ? NUMERAL_SPOTS.slice(0, 3) : NUMERAL_SPOTS.slice(0, count);
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="pointer-events-none absolute inset-0 h-full w-full" data-numerals={spots.length} data-numerals-still={String(still)}>
      {spots.map((s, i) => (
        <g key={`num-${String(s.digit)}`} style={reveal ? { animation: `crypt-reveal-fade 0.8s ease-out ${(1.2 + i * 0.15).toFixed(2)}s both` } : undefined}>
        <g
          className={still ? "" : "animate-realm-mote-rise"}
          style={{ animationDuration: `${String(s.seconds)}s`, transformBox: "view-box" }}
          opacity={still ? 0.45 : 0.8}
        >
          <path
            d={DIGIT_PATHS[s.digit]}
            transform={`translate(${String(s.x - 9)} ${String(s.y - 15)}) scale(1.5)`}
            fill="none"
            stroke={I.gold}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        </g>
      ))}
    </svg>
  );
}
