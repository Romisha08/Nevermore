import type { CSSProperties } from "react";

import { CRYPT_INK as I } from "../content/palette";

// Shared pieces of the three Crypt activity boards (design §6.7 to §6.9). Brass on deep navy,
// parchment text. Meaning is always carried by numbers, dots, shapes and text, never by colour.

/** The close-up's workbench panel. */
export const BOARD_PANEL = "flex w-full flex-col items-center gap-space-4 rounded-3xl border-2 px-space-4 py-space-5";
export const boardStyle: CSSProperties = { background: I.navy, borderColor: I.brass };

/** How long "Show me how" points at the pieces. */
export const DEMO_MS = 2400;

/** A numbered marker for the wordless demo: 1 on the piece, 2 on where it goes (a still frame under Still). */
export function DemoBadge({ step }: { step: 1 | 2 }) {
  return (
    <span
      aria-hidden="true"
      data-demo-step={step}
      className="pointer-events-none absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full font-ui text-body-sm font-extrabold"
      style={{ background: I.amberLight, color: I.night, boxShadow: `0 0 0 3px ${I.brass}` }}
    >
      {step}
    </span>
  );
}

/** A count shown as dots in rows of five, so a child can count before reading numerals. */
export function Dots({ n, size = 6, colour = I.amberLight }: { n: number; size?: number; colour?: string }) {
  const rows = Math.ceil(n / 5);
  const w = Math.min(n, 5) * (size + 2);
  return (
    <svg aria-hidden="true" data-dots={n} width={w} height={rows * (size + 2)} viewBox={`0 0 ${String(w)} ${String(rows * (size + 2))}`}>
      {Array.from({ length: n }, (_, k) => (
        <circle key={`d-${String(k)}`} cx={(k % 5) * (size + 2) + size / 2 + 1} cy={Math.floor(k / 5) * (size + 2) + size / 2 + 1} r={size / 2} fill={colour} />
      ))}
    </svg>
  );
}

/** A small brass gear drawing (also the socket filler). */
export function GearIcon({ r = 12, teeth = 8, fill = I.brass, hub = I.bronze }: { r?: number; teeth?: number; fill?: string; hub?: string }) {
  const s = r * 2 + 8;
  return (
    <svg aria-hidden="true" width={s} height={s} viewBox={`${String(-s / 2)} ${String(-s / 2)} ${String(s)} ${String(s)}`}>
      {Array.from({ length: teeth }, (_, k) => (
        <rect key={`t-${String(k)}`} x="-2.5" y={-r - 4} width="5" height="6" rx="1" fill={fill} transform={`rotate(${String((k / teeth) * 360)})`} />
      ))}
      <circle r={r} fill={fill} stroke={hub} strokeWidth="2" />
      <circle r={r * 0.35} fill={hub} />
    </svg>
  );
}
