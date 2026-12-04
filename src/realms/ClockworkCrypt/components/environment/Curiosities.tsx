import type { CSSProperties } from "react";

import { artBox } from "@ui/ParallaxStage";

import { CRYPT_OVERLAYS } from "../../content/layers";
import { CRYPT_INK as I } from "../../content/palette";
import { DIGIT_PATHS } from "./digits";
import { Sprite } from "./Sprite";
import { plaqueDigit } from "./world";

type Poke = { id: string; n: number } | null;

export interface CuriosityProps {
  poke: Poke;
  still: boolean;
}

const sprite = (id: string) => {
  const o = CRYPT_OVERLAYS.find((x) => x.id === id);
  if (!o) throw new Error(`no overlay ${id}`);
  return o;
};
const count = (poke: Poke, id: string) => (poke?.id === id ? poke.n : 0);
/** A one-off reaction (transform and opacity only). Under Still scene it shows its end state. */
const once = (still: boolean, name: string, ms: number, iterations = 1, direction = "normal"): CSSProperties =>
  still ? {} : { animation: `${name} ${String(ms)}ms ease-in-out ${String(iterations)} ${direction}` };

/** The small brass bird on the Clockhouse cornice: its wings flutter and it hops along. */
export function BirdCuriosity({ poke, still }: CuriosityProps) {
  const o = sprite("brass-bird");
  const n = count(poke, "brass-bird");
  return (
    <div key={`bird-${String(n)}`} data-curiosity="brass-bird" data-poked={String(n > 0)} className="absolute inset-0" style={n ? once(still, "crypt-hop", 900) : undefined}>
      <Sprite sprite={o.sprite} x={o.x} y={o.y} width={o.width} height={o.height} style={n ? once(still, "realm-wing-flap", 200, 4, "alternate") : undefined} />
    </div>
  );
}

/** The wind-up key turns three times, and a small gear beside it nudges. */
export function KeyCuriosity({ poke, still }: CuriosityProps) {
  const o = sprite("wind-up-key");
  const n = count(poke, "wind-up-key");
  return (
    <div data-curiosity="wind-up-key" data-poked={String(n > 0)} className="absolute inset-0">
      <Sprite key={`key-${String(n)}`} sprite={o.sprite} x={o.x} y={o.y} width={o.width} height={o.height} style={n ? once(still, "crypt-key-turn", 1800) : undefined} />
      <Sprite key={`keygear-${String(n)}`} sprite="sprites/gear.svg" x={o.x + 74} y={o.y - 48} width={46} height={46} style={n ? once(still, "crypt-nudge", 700, 2) : undefined} />
    </div>
  );
}

/** L4 curiosities: the steam valve, the number plaque and the workshop window. */
export function LedgeCuriosities({ poke, still }: CuriosityProps) {
  const valve = sprite("steam-valve");
  const plaque = sprite("number-plaque");
  const shop = sprite("workshop-window");
  const v = count(poke, "steam-valve");
  const p = count(poke, "number-plaque");
  const s = count(poke, "workshop-window");
  const digit = plaqueDigit(p);
  return (
    <>
      <div data-curiosity="steam-valve" data-poked={String(v > 0)} className="absolute inset-0">
        <Sprite sprite={valve.sprite} x={valve.x} y={valve.y} width={valve.width} height={valve.height} />
        {v ? (
          <div key={`puff-${String(v)}`} className="absolute rounded-full" style={{ ...artBox(valve.x - 30, valve.y - 110, 60, 60), background: `radial-gradient(closest-side, ${I.ghost}, transparent)`, opacity: still ? 0.5 : 0, ...once(still, "crypt-puff", 1800) }} />
        ) : null}
      </div>
      <div data-curiosity="number-plaque" data-digit={digit ?? ""} className="absolute inset-0">
        <Sprite sprite={plaque.sprite} x={plaque.x} y={plaque.y} width={plaque.width} height={plaque.height} />
        {digit !== null ? (
          <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full">
            <g key={`digit-${String(p)}`} style={{ transformOrigin: `${String(plaque.x)}px ${String(plaque.y)}px`, transformBox: "view-box", ...once(still, "crypt-flip", 350) }}>
              <path d={DIGIT_PATHS[digit]} transform={`translate(${String(plaque.x - 12)} ${String(plaque.y - 20)}) scale(2)`} fill="none" stroke={I.gold} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </svg>
        ) : null}
      </div>
      <div data-curiosity="workshop-window" data-poked={String(s > 0)} className="absolute inset-0">
        <Sprite sprite={shop.sprite} x={shop.x} y={shop.y} width={shop.width} height={shop.height} />
        {s ? (
          <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full">
            <g key={`wrench-${String(s)}`} style={{ transformOrigin: `${String(shop.x + 14)}px ${String(shop.y + 6)}px`, transformBox: "view-box", ...once(still, "crypt-wave", 300, 6, "alternate") }}>
              <path d={`M${String(shop.x + 14)} ${String(shop.y + 6)} L${String(shop.x + 26)} ${String(shop.y - 14)}`} stroke={I.moon} strokeWidth="4" strokeLinecap="round" />
              <circle cx={shop.x + 27} cy={shop.y - 16} r="5" fill="none" stroke={I.moon} strokeWidth="3" />
            </g>
          </svg>
        ) : null}
      </div>
    </>
  );
}
