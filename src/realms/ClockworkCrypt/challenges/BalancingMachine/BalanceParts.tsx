import { CRYPT_INK as I } from "../../content/palette";
import { GearIcon } from "../BoardParts";

export interface ScaleProps {
  tilt: number;
  left: readonly number[];
  right: readonly number[];
  kind: "cogs" | "weights";
  level: boolean;
  /** Hint step 2: a soft ghost arrow over the heavier pan. */
  arrow: "left" | "right" | null;
  still: boolean;
}

function Load({ items, kind, x, y }: { items: readonly number[]; kind: "cogs" | "weights"; x: number; y: number }) {
  return (
    <g>
      {items.map((v, i) => {
        const cx = x - ((items.length - 1) * 13) / 2 + i * 13;
        return kind === "cogs" ? (
          <circle key={`c-${String(i)}`} cx={cx} cy={y - 8} r="6" fill={I.brass} stroke={I.bronze} strokeWidth="1.5" />
        ) : (
          <g key={`w-${String(i)}`}>
            <rect x={cx - 6} y={y - 18} width="12" height="16" rx="2" fill={I.bronze} stroke={I.brass} strokeWidth="1" />
            <text x={cx} y={y - 6} textAnchor="middle" fontSize="10" fontWeight="800" fill={I.ghost}>
              {v}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** The brass balance: a beam on a post with two pans. It eases to each new angle in 0.4 s. */
export function Scale({ tilt, left, right, kind, level, arrow, still }: ScaleProps) {
  const ease = still ? "none" : "transform 0.4s ease-out";
  // Positive tilt is "left side down": an SVG rotation is clockwise, so negate it.
  const beam = { transform: `rotate(${String(-tilt)}deg)`, transformOrigin: "160px 60px", transformBox: "view-box" as const, transition: ease };
  const pan = (side: -1 | 1) => ({ transform: `rotate(${String(tilt)}deg)`, transformOrigin: `${String(160 + side * 110)}px 60px`, transformBox: "view-box" as const, transition: ease });
  return (
    <svg aria-hidden="true" viewBox="0 0 320 200" data-scale-tilt={tilt.toFixed(1)} className="w-full max-w-md">
      <path d="M150 190 H170 L166 66 H154 Z" fill={I.bronze} />
      <rect x="120" y="186" width="80" height="10" rx="4" fill={I.brass} />
      <g style={beam}>
        <rect x="40" y="56" width="240" height="8" rx="4" fill={I.brass} stroke={I.bronze} strokeWidth="1.5" />
        {[-1, 1].map((side) => {
          const x = 160 + side * 110;
          const items = side === -1 ? left : right;
          return (
            <g key={`pan-${String(side)}`} style={pan(side as -1 | 1)}>
              <path d={`M${String(x)} 60 L${String(x - 34)} 120 M${String(x)} 60 L${String(x + 34)} 120`} stroke={I.bronze} strokeWidth="2" />
              <path d={`M${String(x - 42)} 120 H${String(x + 42)} Q${String(x)} 138 ${String(x - 42)} 120 Z`} fill={I.copper} stroke={I.brass} strokeWidth="2" />
              <Load items={items} kind={kind} x={x} y={120} />
              {arrow === (side === -1 ? "left" : "right") ? (
                <path data-ghost-arrow={arrow} d={`M${String(x)} 150 v18 m-8 -8 l8 8 l8 -8`} fill="none" stroke={I.ghost} strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
              ) : null}
            </g>
          );
        })}
      </g>
      <circle cx="160" cy="60" r="7" fill={I.gold} />
      {/* The lamp lights when level; a straight-line "level" glyph shows beside it (shape, not only colour). */}
      <circle data-level-lamp={String(level)} cx="160" cy="24" r="10" fill={level ? I.amberLight : I.nightMid} stroke={I.brass} strokeWidth="2" />
      {level ? <path data-level-glyph="" d="M128 24 H146 M174 24 H192" stroke={I.amberLight} strokeWidth="4" strokeLinecap="round" /> : null}
    </svg>
  );
}

export interface ItemButtonProps {
  value: number;
  kind: "cogs" | "weights";
  where: "tray" | "pan";
  disabled: boolean;
  onPress: () => void;
}

/** A loose cog or weight. In the tray it is added to the right pan; on the pan it is taken back. */
export function ItemButton({ value, kind, where, disabled, onPress }: ItemButtonProps) {
  const name = kind === "cogs" ? "Cog" : `Weight ${String(value)}`;
  return (
    <button
      type="button"
      data-balance-item={where}
      data-value={value}
      aria-label={where === "tray" ? `${name}, put on the right pan` : `${name} on the right pan, take it back`}
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) onPress();
      }}
      className="flex min-h-touch-comfortable min-w-touch-comfortable flex-col items-center justify-center rounded-xl border-2 p-space-1"
      style={{ borderColor: I.brass, background: I.nightMid }}
    >
      {kind === "cogs" ? <GearIcon r={9} /> : <span className="font-ui text-body font-extrabold text-parchment-light">{value}</span>}
      {where === "pan" ? <span className="font-ui text-body-sm text-parchment-light">Take it back</span> : null}
    </button>
  );
}
