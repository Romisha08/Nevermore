import type { CSSProperties } from "react";

import { CRYPT_OVERLAYS } from "../../content/layers";
import { HOTSPOTS } from "../../content/layout";
import { CRYPT_INK as I } from "../../content/palette";
import { MACHINE_LAMP, MACHINE_SOCKETS, PENDULUM } from "./geometry";
import { Sprite } from "./Sprite";
import type { CryptWorld } from "./world";

export interface ActivityHaloProps {
  id: keyof typeof HOTSPOTS;
  radius: number;
}

/** A soft warm light behind an activity object; it brightens when its button is pointed at or focused. */
export function ActivityHalo({ id, radius }: ActivityHaloProps) {
  const p = HOTSPOTS[id];
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-crypt-halo={id} style={{ opacity: 0.4 }}>
      <defs>
        <radialGradient id={`crypt-halo-${id}`}>
          <stop offset="0" stopColor={I.amberLight} stopOpacity="0.55" />
          <stop offset="1" stopColor={I.amber} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={p.x} cy={p.y} r={radius} fill={`url(#crypt-halo-${id})`} />
    </svg>
  );
}

export interface LedgeProps {
  world: CryptWorld;
  /** Lite and full: the pendulum swings. Full only: the machine's own gears. */
  animate: boolean;
  animateDetail: boolean;
  fade: string;
}

/** L4 overlays: the hub machine's gears and lamp, the brass scale, the pendulum, ironwork and two lamps. */
// The brass scale is now drawn by the Golden Scale structure (ActivityMarkers), not the sprite.
export function Ledge({ world, animate, animateDetail, fade }: LedgeProps) {
  const swing: CSSProperties = {
    transformOrigin: `${String(PENDULUM.x)}px ${String(PENDULUM.y)}px`,
    transformBox: "view-box",
    ...(animate && world.pendulumSwings ? ({ "--swing": "8deg", animation: "realm-pendulum 5s ease-in-out infinite alternate" } as CSSProperties) : {}),
  };
  const bob = PENDULUM.y + PENDULUM.length;
  return (
    <>
      <ActivityHalo id="repair-the-gears" radius={120} />
      <ActivityHalo id="balancing-machine" radius={130} />
      {CRYPT_OVERLAYS.filter((o) => o.id.startsWith("ironwork-")).map((o) => (
        <Sprite key={o.id} sprite={o.sprite} x={o.x} y={o.y} width={o.width} height={o.height} />
      ))}
      <div data-machine={world.machineRuns ? "running" : "stopped"} className="absolute inset-0" style={{ opacity: world.machineRuns ? 1 : 0, transition: fade }}>
        {MACHINE_SOCKETS.map((s, i) => (
          <Sprite
            key={`socket-${String(i)}`}
            sprite="sprites/gear.svg"
            x={s.x}
            y={s.y}
            width={24}
            height={24}
            style={animateDetail && world.machineRuns ? { animation: `realm-gear-spin 80s linear infinite${i % 2 ? " reverse" : ""}` } : undefined}
          />
        ))}
      </div>
      <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full">
        <g data-machine-lamp={String(world.machineRuns)} style={{ opacity: world.machineRuns ? 1 : 0, transition: fade }}>
          <circle cx={MACHINE_LAMP.x} cy={MACHINE_LAMP.y} r="22" fill={I.amber} opacity="0.35" />
          <circle cx={MACHINE_LAMP.x} cy={MACHINE_LAMP.y} r="8" fill={I.amberLight} />
        </g>
        <g data-pendulum={world.pendulumSwings ? "swinging" : "still"} style={swing}>
          <path d={`M${String(PENDULUM.x)} ${String(PENDULUM.y)} V${String(bob - 20)}`} stroke={I.bronze} strokeWidth="6" />
          <circle cx={PENDULUM.x} cy={PENDULUM.y} r="7" fill={I.brass} />
          <circle cx={PENDULUM.x} cy={bob} r="24" fill={I.brass} stroke={I.bronze} strokeWidth="4" />
          <circle cx={PENDULUM.x} cy={bob} r="9" fill={world.pendulumSwings ? I.amberLight : I.bronze} style={{ transition: fade }} />
        </g>
      </svg>
      {CRYPT_OVERLAYS.filter((o) => o.id.startsWith("lamp-") && o.above === "l4-ledge").map((o) => (
        <Sprite key={o.id} name={o.id} sprite={o.sprite} x={o.x} y={o.y} width={o.width} height={o.height} style={{ opacity: world.lampGlow, transition: fade }} />
      ))}
    </>
  );
}
