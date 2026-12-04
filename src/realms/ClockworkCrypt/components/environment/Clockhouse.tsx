import type { CSSProperties } from "react";

import { CLOCK_FACE, CRYPT_OVERLAYS } from "../../content/layers";
import { CRYPT_INK as I } from "../../content/palette";
import { Sprite } from "./Sprite";
import type { CryptWorld } from "./world";

export interface ClockhouseLightsProps {
  world: CryptWorld;
  /** How many windows may flicker (0 under Still scene). */
  flicker: number;
  animate: boolean;
  fade: string;
}

const CX = 617 + CLOCK_FACE.lx;
const CY = CLOCK_FACE.ly;
const WINDOWS = CRYPT_OVERLAYS.filter((o) => o.id.startsWith("window-glow-"));
const BANNERS = CRYPT_OVERLAYS.filter((o) => o.above === "l1-clockhouse" && o.id.startsWith("banner-"));
const face = CRYPT_OVERLAYS.find((o) => o.id === "clock-face-lit");
const rose = CRYPT_OVERLAYS.find((o) => o.id === "rose-window");

const spin = (animate: boolean, seconds: number): CSSProperties =>
  animate ? { animation: `realm-gear-spin ${String(seconds)}s linear infinite` } : {};

/**
 * Everything that lights up on the Clockhouse (design §5.3.2, L1 overlays):
 * window glow, the rose window, the clock face rim (balancing-machine), the lit
 * face and turning hands (level 2), and the ring of tower lights (level 3).
 */
export function ClockhouseLights({ world, flicker, animate, fade }: ClockhouseLightsProps) {
  const pivot: CSSProperties = { transformOrigin: `${String(CX)}px ${String(CY)}px`, transformBox: "view-box" };
  return (
    <>
      <div data-window-glow={world.windowGlow} className="absolute inset-0" style={{ opacity: world.windowGlow, transition: fade }}>
        {WINDOWS.map((w, i) => (
          <Sprite key={w.id} name={w.id} sprite={w.sprite} x={w.x} y={w.y} width={w.width} height={w.height} className={i < flicker ? "animate-flicker" : ""} style={{ animationDelay: `${String(-i * 0.7)}s` }} />
        ))}
      </div>
      {rose ? <Sprite sprite={rose.sprite} x={rose.x} y={rose.y} width={rose.width} height={rose.height} style={{ opacity: world.clockLit ? 1 : 0.6, transition: fade }} /> : null}
      {face ? (
        <Sprite name="clock-face-lit" sprite={face.sprite} x={face.x} y={face.y} width={face.width} height={face.height} style={{ opacity: world.clockLit ? 1 : 0, transition: fade }} />
      ) : null}
      <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-clock-rim={String(world.pendulumSwings)} data-clock-lit={String(world.clockLit)}>
        <g style={{ opacity: world.pendulumSwings ? 1 : 0, transition: fade }}>
          <circle cx={CX} cy={CY} r={CLOCK_FACE.r + 10} fill="none" stroke={I.amber} strokeOpacity="0.3" strokeWidth="16" />
          <circle cx={CX} cy={CY} r={CLOCK_FACE.r + 4} fill="none" stroke={I.amberLight} strokeWidth="5" />
        </g>
        {world.clockLit ? (
          <g data-clock-hands="">
            <path d={`M${String(CX)} ${String(CY + 10)} V${String(CY - 58)}`} stroke={I.bronze} strokeWidth="9" strokeLinecap="round" style={{ ...pivot, ...spin(animate, 720), rotate: animate ? undefined : "300deg" }} />
            <path d={`M${String(CX)} ${String(CY + 14)} V${String(CY - 92)}`} stroke={I.navy} strokeWidth="6" strokeLinecap="round" style={{ ...pivot, ...spin(animate, 60) }} />
            <circle cx={CX} cy={CY} r="9" fill={I.brass} />
          </g>
        ) : null}
        {world.towerLights ? (
          <g data-tower-lights="" className={animate ? "animate-realm-glint" : ""}>
            {Array.from({ length: 16 }, (_, k) => {
              const a = (k / 16) * Math.PI * 2;
              return <circle key={`tl-${String(k)}`} cx={CX + Math.cos(a) * 150} cy={CY + Math.sin(a) * 150} r="5" fill={I.gold} />;
            })}
          </g>
        ) : null}
      </svg>
      {BANNERS.map((b) => (
        <Sprite key={b.id} sprite={b.sprite} x={b.x} y={b.y} width={b.width} height={b.height} />
      ))}
    </>
  );
}
