import { CRYPT_INK as I } from "../../content/palette";
import { ClockBridge } from "./ClockBridge";
import { GearFurnace } from "./GearFurnace";
import { GoldenScale } from "./GoldenScale";
import type { CryptWorld } from "./world";

export interface ActivityMarkersProps {
  world: CryptWorld;
  /** Ambient loops may run (false under Still scene; reduced motion stops them in CSS too). */
  animate: boolean;
}

/** A radial glow from `inner` at the centre to transparent `outer`. */
function Glow({ id, inner, outer, strength }: { id: string; inner: string; outer: string; strength: number }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={inner} stopOpacity={strength} />
      <stop offset="0.55" stopColor={outer} stopOpacity={strength * 0.45} />
      <stop offset="1" stopColor={outer} stopOpacity="0" />
    </radialGradient>
  );
}

/**
 * The three activity structures, built into the valley at each activity (visual review after
 * Phase 4): the Gear Furnace, the Clock Bridge and the Golden Scale. Each has its own
 * silhouette and colour emphasis. They sit at the play plane's depth with the hotspot buttons,
 * which stay the only controls and carry the names. Idle loops use only opacity and transform,
 * and none renders under Still scene.
 */
export function ActivityMarkers({ world, animate }: ActivityMarkersProps) {
  return (
    <div aria-hidden="true" data-activity-markers="" className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <Glow id="crypt-furnace-halo" inner={I.amberLight} outer={I.copper} strength={0.55} />
          <Glow id="crypt-bridge-halo" inner={I.amberLight} outer={I.teal} strength={0.6} />
          <Glow id="crypt-lantern-halo" inner={I.amberLight} outer={I.amber} strength={0.75} />
          <Glow id="crypt-scale-halo" inner={I.gold} outer={I.amber} strength={0.4} />
          <radialGradient id="crypt-furnace-fire" cx="0.5" cy="0.9" r="0.9">
            <stop offset="0" stopColor={I.amberLight} />
            <stop offset="0.5" stopColor={I.amber} />
            <stop offset="1" stopColor={I.copper} />
          </radialGradient>
          <radialGradient id="crypt-scale-dial">
            <stop offset="0" stopColor={I.amberLight} />
            <stop offset="0.7" stopColor={I.gold} />
            <stop offset="1" stopColor={I.amber} />
          </radialGradient>
        </defs>
        <GearFurnace animate={animate} done={world.machineRuns} />
        <ClockBridge animate={animate} done={world.bridgeExtended} />
        <GoldenScale animate={animate} done={world.pendulumSwings} />
      </svg>
    </div>
  );
}
