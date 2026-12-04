import { CRYPT_OVERLAYS } from "../../content/layers";
import { CRYPT_INK as I } from "../../content/palette";
import { BRIDGE_GAP } from "./geometry";
import { ActivityHalo } from "./Ledge";
import { Sprite } from "./Sprite";
import { HubGear } from "./Valley";
import type { CryptWorld } from "./world";

const PLANKS = 4;

export interface BridgeProps {
  world: CryptWorld;
  animate: boolean;
  /** Lamps that may flicker. */
  flicker: boolean;
  fade: string;
}

/** L5 overlays: the planks that close the deck gap, the foreground gears, the hanging lamps. */
export function Bridge({ world, animate, flicker, fade }: BridgeProps) {
  const w = (BRIDGE_GAP.x1 - BRIDGE_GAP.x0) / PLANKS;
  return (
    <>
      <ActivityHalo id="number-bridge" radius={110} />
      <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-bridge={world.bridgeExtended ? "extended" : "gap"}>
        {world.bridgeExtended
          ? Array.from({ length: PLANKS }, (_, k) => (
              <g key={`plank-${String(k)}`} style={{ transition: fade }}>
                <rect
                  x={BRIDGE_GAP.x0 + k * w + 1}
                  y={BRIDGE_GAP.top}
                  width={w - 2}
                  height={BRIDGE_GAP.bottom - BRIDGE_GAP.top}
                  rx="2"
                  fill={I.bronze}
                  stroke={I.navy}
                  strokeOpacity="0.5"
                  strokeWidth="2"
                />
                <rect x={BRIDGE_GAP.x0 + k * w + 3} y={BRIDGE_GAP.top + 2} width={w - 6} height="4" fill={I.gold} opacity="0.45" />
                <circle cx={BRIDGE_GAP.x0 + k * w + w / 2} cy={BRIDGE_GAP.bottom - 7} r="2.5" fill={I.brass} />
              </g>
            ))
          : null}
      </svg>
      <HubGear id="gear-fore-left" running={animate && world.valleyRunning} reverse />
      <HubGear id="gear-fore-right" running={animate && world.valleyRunning} />
      {CRYPT_OVERLAYS.filter((o) => o.id.startsWith("lamp-") && o.above === "l5-bridge").map((o, i) => (
        <Sprite
          key={o.id}
          name={o.id}
          sprite={o.sprite}
          x={o.x}
          y={o.y}
          width={o.width}
          height={o.height}
          className={flicker && world.valleyRunning ? "animate-flicker" : ""}
          style={{ opacity: world.lampGlow, transition: fade, animationDelay: `${String(-i * 0.9)}s` }}
        />
      ))}
    </>
  );
}
