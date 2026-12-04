import type { CSSProperties } from "react";

import { artBox } from "@ui/ParallaxStage";

import { CRYPT_OVERLAYS } from "../../content/layers";
import type { CryptOverlay } from "../../content/layers";
import { CRYPT_INK as I } from "../../content/palette";
import { Sprite } from "./Sprite";
import type { CryptWorld } from "./world";

const by = (id: string): CryptOverlay => {
  const o = CRYPT_OVERLAYS.find((x) => x.id === id);
  if (!o) throw new Error(`no overlay ${id}`);
  return o;
};

/**
 * A hub gear (design §5.3): still at level 0, one slow turn per 80 s once the
 * valley runs. Neighbours turn the other way, as meshing gears do.
 */
export function HubGear({ id, running, reverse }: { id: string; running: boolean; reverse?: boolean }) {
  const g = by(id);
  const style: CSSProperties = running ? { animation: `realm-gear-spin 80s linear infinite${reverse ? " reverse" : ""}` } : {};
  return <Sprite name={id} sprite={g.sprite} x={g.x} y={g.y} width={g.width} height={g.height} style={style} />;
}

export interface ValleyProps {
  world: CryptWorld;
  animate: boolean;
  fade: string;
}

/** L2 overlays: three far gears, the mechanical waterfall, wine-red banners. */
export function FarValley({ world, animate, fade }: ValleyProps) {
  const falls = by("waterfall");
  const run = animate && world.valleyRunning;
  return (
    <>
      <HubGear id="gear-far-left" running={run} />
      <HubGear id="gear-far-mid" running={run} reverse />
      <HubGear id="gear-far-right" running={run} reverse />
      <div data-waterfall={world.waterfallFlows ? "flowing" : "still"} className="absolute inset-0">
        <Sprite sprite={falls.sprite} x={falls.x} y={falls.y} width={falls.width} height={falls.height} style={{ opacity: world.waterfallFlows ? 1 : 0.55, transition: fade }} />
        {world.waterfallFlows ? (
          <div className="absolute overflow-hidden" style={artBox(falls.x - 40, falls.y - 150, 80, 300)}>
            {[0, 1].map((k) => (
              <div
                key={`band-${String(k)}`}
                className={animate ? "animate-shimmer" : ""}
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `repeating-linear-gradient(180deg, transparent 0 14px, ${I.moon} 14px 18px)`,
                  opacity: 0.35,
                  animationDelay: `${String(-k * 2)}s`,
                  transform: `translateY(${String(k * 8)}px)`,
                }}
              />
            ))}
          </div>
        ) : null}
      </div>
      {CRYPT_OVERLAYS.filter((o) => o.above === "l2-far-valley" && o.id.startsWith("banner-")).map((b) => (
        <Sprite key={b.id} sprite={b.sprite} x={b.x} y={b.y} width={b.width} height={b.height} />
      ))}
    </>
  );
}

/** L3 overlays: the mid gear, the copper pipes' warm glow, the travelling platform. */
export function MidValley({ world, animate, fade }: ValleyProps) {
  return (
    <>
      <HubGear id="gear-mid" running={animate && world.valleyRunning} />
      <div
        data-pipe-glow={String(world.machineRuns)}
        className="absolute"
        style={{ ...artBox(0, 660, 1600, 16), background: `linear-gradient(180deg, transparent, ${I.amber}, transparent)`, opacity: world.machineRuns ? 0.7 : 0, transition: fade }}
      />
      {world.bridgeExtended ? (
        <div data-platform="travelling" className="absolute" style={artBox(1030, 536, 90, 44)}>
          <svg
            aria-hidden="true"
            viewBox="0 0 90 44"
            className="h-full w-full"
            style={animate ? ({ "--travel": "330%", animation: "crypt-platform 8s ease-in-out infinite alternate" } as CSSProperties) : undefined}
          >
            <path d="M45 0 V14" stroke={I.bronze} strokeWidth="3" />
            <rect x="6" y="14" width="78" height="20" rx="4" fill={I.bronze} stroke={I.brass} strokeWidth="2" />
            <rect x="12" y="18" width="66" height="5" fill={I.wine} />
            <circle cx="20" cy="38" r="5" fill={I.brass} />
            <circle cx="70" cy="38" r="5" fill={I.brass} />
          </svg>
        </div>
      ) : null}
    </>
  );
}
