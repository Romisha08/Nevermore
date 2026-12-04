import type { CSSProperties } from "react";

import { useDragPiece } from "@ui/PlacementBoard";

import { CRYPT_INK as I } from "../../content/palette";
import { DemoBadge, Dots, GearIcon } from "../BoardParts";

export const GAP_SLOT = "gear-gap";

export interface GearPieceProps {
  size: number;
  /** Tiers 2 and 3 carve the numeral on the gear. */
  numeral: boolean;
  held: boolean;
  demo: boolean;
  /** Hovering after a "not yet": it floats back to the rack. */
  hovering: boolean;
  still: boolean;
  disabled: boolean;
  onSelect: () => void;
  onDrop: () => void;
}

/** A loose gear: its size shows as the gear's width, as dots and (tiers 2–3) as a numeral. */
export function GearPiece({ size, numeral, held, demo, hovering, still, disabled, onSelect, onDrop }: GearPieceProps) {
  const { handlers, consumeClick } = useDragPiece({
    still,
    onStart: () => {
      if (!held) onSelect();
    },
    onDrop: (slot) => {
      if (slot === GAP_SLOT) onDrop();
    },
  });
  const name = `Gear of ${String(size)}${held ? ", holding" : ""}`;
  return (
    <div className="relative">
      <button
        type="button"
        data-piece={`gear-${String(size)}`}
        data-held={String(held)}
        aria-pressed={held}
        aria-label={name}
        aria-disabled={disabled}
        onClick={() => {
          if (consumeClick() || disabled) return;
          onSelect();
        }}
        {...handlers}
        className="flex min-h-touch-comfortable min-w-touch-comfortable touch-none flex-col items-center justify-center gap-space-1 rounded-xl border-2 p-space-2"
        style={{
          borderColor: held ? I.amberLight : I.brass,
          background: I.nightMid,
          boxShadow: held ? `0 0 0 4px ${I.gold}` : undefined,
          animation: hovering && !still ? "realm-bob 0.5s ease-in-out 2 alternate" : undefined,
        }}
      >
        <GearIcon r={10 + size * 1.6} teeth={6 + size} />
        <Dots n={size} />
        {numeral ? (
          <span aria-hidden="true" className="font-ui text-body font-extrabold text-parchment-light">
            {size}
          </span>
        ) : null}
      </button>
      {demo ? <DemoBadge step={1} /> : null}
    </div>
  );
}

export interface MachineRowProps {
  before: number;
  after: number;
  /** Sizes of the gears already dropped into the gap, in order. */
  placed: readonly number[];
  /** Empty sockets still open. */
  open: number;
  /** Hint step 2: the empty sockets are counted 1, 2, 3. */
  count: boolean;
  demo: boolean;
  running: boolean;
  still: boolean;
  onGap: () => void;
}

const SOCKET = 30;
const spin = (on: boolean, still: boolean, reverse = false): CSSProperties =>
  on && !still ? { animation: `realm-gear-spin 8s linear infinite${reverse ? " reverse" : ""}` } : {};

/**
 * The stopped machine: a row of round sockets. The gap is one button ("Gap of 3 sockets").
 * While the machine runs (all filled) its gears turn once per 8 s in the close-up.
 */
export function MachineRow({ before, after, placed, open, count, demo, running, still, onGap }: MachineRowProps) {
  const filled = (n: number, key: string) =>
    Array.from({ length: n }, (_, k) => (
      <span key={`${key}-${String(k)}`} data-socket="full" className="flex items-center justify-center" style={{ width: SOCKET, ...spin(running, still, k % 2 === 1) }}>
        <GearIcon r={10} />
      </span>
    ));
  return (
    <div data-machine-row="" data-running={String(running)} className="flex flex-wrap items-center justify-center gap-space-1 rounded-2xl border-2 px-space-3 py-space-3" style={{ borderColor: I.bronze, background: I.teal }}>
      {filled(before, "b")}
      {placed.map((size, k) => (
        <span key={`p-${String(k)}`} data-socket="placed" className="flex items-center justify-center" style={{ width: SOCKET * size, ...spin(running, still) }}>
          <GearIcon r={Math.min(10 + size * 1.6, SOCKET * size * 0.45)} teeth={6 + size} fill={I.gold} />
        </span>
      ))}
      {open > 0 ? (
        <span className="relative">
          <button
            type="button"
            data-drop-slot={GAP_SLOT}
            aria-label={`Gap of ${String(open)} ${open === 1 ? "socket" : "sockets"}`}
            onClick={onGap}
            className="flex min-h-touch-min min-w-touch-min items-center justify-center rounded-xl border-2 border-dashed px-space-1"
            style={{ borderColor: I.amberLight }}
          >
            {Array.from({ length: open }, (_, k) => (
              <span key={`o-${String(k)}`} aria-hidden="true" data-socket="empty" className={`m-[2px] flex h-6 w-6 items-center justify-center rounded-full border-2 font-ui text-body-sm font-bold text-parchment-light ${count && !still ? "animate-realm-glint" : ""}`} style={{ borderColor: I.brass }}>
                {count ? k + 1 : ""}
              </span>
            ))}
          </button>
          {demo ? <DemoBadge step={2} /> : null}
        </span>
      ) : null}
      {filled(after, "a")}
      {/* The small lamp that lights when the machine runs (also said in words by the caller). */}
      <span aria-hidden="true" data-machine-lamp={String(running)} className="ml-space-2 h-4 w-4 rounded-full" style={{ background: running ? I.amberLight : I.bronze, boxShadow: running ? `0 0 12px ${I.amber}` : undefined }} />
    </div>
  );
}
