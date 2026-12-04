import { useRef } from "react";
import type { CSSProperties } from "react";

import { useLookAt } from "@core/realm/hooks/useLookAt";
import type { CharacterPose, CharacterProps } from "@core/realm/types";

import { useCryptSession } from "../components/cryptSession";
import { TICK_TOCK_AT } from "../content/layout";
import { CRYPT_INK as I } from "../content/palette";

/** Head turn toward the look target, never a full spin (design §7.3). */
export const HEAD_TURN_MAX_DEG = 40;
/** Wing plates open this far on celebrate, then close. */
export const WING_OPEN_DEG = 20;
/** Chest gears: one slow turn per 60 s at rest, 8 s while thinking. */
export const CHEST_GEAR_SECONDS = { rest: 60, think: 8 } as const;

/** Pure pose facts, so the limits are tested without a DOM. */
export function tickTockPose(pose: CharacterPose) {
  const happy = pose === "happy" || pose === "celebrate";
  return {
    wingDeg: happy ? WING_OPEN_DEG : 0,
    pointing: pose === "point",
    gearSeconds: pose === "think" ? CHEST_GEAR_SECONDS.think : CHEST_GEAR_SECONDS.rest,
    hop: happy,
  };
}

function ChestGear({ cx, cy, r, seconds, moving, reverse }: { cx: number; cy: number; r: number; seconds: number; moving: boolean; reverse?: boolean }) {
  const teeth = Array.from({ length: 8 }, (_, k) => (k / 8) * 360);
  const style: CSSProperties = {
    transformOrigin: `${String(cx)}px ${String(cy)}px`,
    transformBox: "view-box",
    ...(moving ? { animation: `realm-gear-spin ${String(seconds)}s linear infinite${reverse ? " reverse" : ""}` } : {}),
  };
  return (
    <g data-part="chest-gear" data-gear-seconds={seconds} style={style}>
      {teeth.map((a) => (
        <rect key={`t-${String(a)}`} x={cx - 2.5} y={cy - r - 3} width="5" height="6" rx="1" fill={I.brass} transform={`rotate(${String(a)} ${String(cx)} ${String(cy)})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={I.brass} stroke={I.bronze} strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r * 0.35} fill={I.bronze} />
    </g>
  );
}

function Eye({ cx, moving }: { cx: number; moving: boolean }) {
  const iris = { transform: "translate(calc(var(--look-x, 0) * 4px), calc(var(--look-y, 0) * 3px))" } as CSSProperties;
  return (
    <g data-part="eye">
      <circle cx={cx} cy="74" r="17" fill={I.bronze} />
      {/* A glass lens with a warm amber iris (never red, never slit) */}
      <circle cx={cx} cy="74" r="13" fill={I.ghost} />
      <g style={iris}>
        <circle cx={cx} cy="75" r="7" fill={I.amber} />
        <circle cx={cx} cy="75" r="3.2" fill={I.navy} />
        <circle cx={cx - 3} cy="71" r="2" fill={I.ghost} />
      </g>
      {/* The lid plate: a soft blink every few seconds */}
      <path
        data-part="lid"
        d={`M${String(cx - 14)} 74 A14 14 0 0 1 ${String(cx + 14)} 74 Z`}
        fill={I.brass}
        className={moving ? "crypt-blink" : ""}
        style={{ transformOrigin: `${String(cx)}px 60px`, transformBox: "view-box", transform: moving ? undefined : "scaleY(0.15)" }}
      />
      <circle cx={cx} cy="74" r="17" fill="none" stroke={I.brass} strokeWidth="2.5" />
    </g>
  );
}

/**
 * Tick-Tock, the friendly mechanical owl of the Clockwork Crypt (design §7.3): a bronze and
 * brass body, large glass eyes, tiny wing plates and gears turning in the chest. His head turns
 * up to 40° toward what he looks at; the wing plates open 20° when he celebrates; he points with
 * a wing tip at hint step 3. Under Still scene every pose changes without motion. Decorative:
 * the shell's character button carries his name.
 */
export function TickTock({ pose, look, still, detail }: CharacterProps) {
  const ref = useRef<SVGSVGElement>(null);
  useLookAt(ref, TICK_TOCK_AT, look);
  const moving = !still;
  const { wingsOpen } = useCryptSession();
  const base = tickTockPose(pose);
  // The finale's 5 s beat: Tick-Tock spreads his wings briefly (design §5.3).
  const p = wingsOpen ? { ...base, wingDeg: WING_OPEN_DEG } : base;
  const head = {
    transform: `rotate(calc(var(--look-x, 0) * ${String(HEAD_TURN_MAX_DEG)}deg))`,
    transformOrigin: "100px 96px",
    transformBox: "view-box",
    transition: moving ? "transform 0.4s ease-out" : "none",
  } as CSSProperties;
  const wing = (side: 1 | -1, pivotX: number): CSSProperties => ({
    transform: `rotate(${String(side * -p.wingDeg)}deg)`,
    transformOrigin: `${String(pivotX)}px 112px`,
    transformBox: "view-box",
    transition: moving ? "transform 0.3s ease-out" : "none",
  });
  return (
    <svg ref={ref} aria-hidden="true" data-character="tick-tock" data-pose={pose} viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      <ellipse cx="100" cy="194" rx="38" ry="5" fill={I.night} opacity="0.45" />
      <g key={p.hop ? "hop" : "perch"} style={p.hop && moving ? { animation: "crypt-owl-hop 420ms ease-in-out 1" } : undefined}>
        <g className={moving && pose === "idle" && detail === "full" ? "animate-realm-bob-slow" : ""} style={{ "--bob": "-2px" } as CSSProperties}>
          {/* Feet on the rail */}
          <path d="M84 180 v10 m-6 0 h12 M116 180 v10 m-6 0 h12" stroke={I.brass} strokeWidth="4" strokeLinecap="round" />
          {/* Body: a riveted bronze egg with a brass belly plate */}
          <path data-part="body" d="M60 150 C56 112 74 94 100 94 C126 94 144 112 140 150 C136 176 118 184 100 184 C82 184 64 176 60 150 Z" fill={I.bronze} stroke={I.brass} strokeWidth="2.5" />
          <path d="M76 132 C76 116 124 116 124 132 L124 160 C118 174 82 174 76 160 Z" fill={I.navy} stroke={I.brass} strokeWidth="2" />
          {[112, 128, 168].map((y, k) => (
            <circle key={`rivet-${String(k)}`} cx={k === 2 ? 100 : 66 + k * 68} cy={y} r="2.4" fill={I.gold} />
          ))}
          {/* Visible gears in the chest */}
          <ChestGear cx={90} cy={140} r={11} seconds={p.gearSeconds} moving={moving} />
          <ChestGear cx={110} cy={154} r={8} seconds={p.gearSeconds} moving={moving} reverse />
          {/* Wing plates: open 20° on celebrate; the right wing tip points at hint step 3 */}
          <g data-part="wing-left" data-wing-deg={p.wingDeg} style={wing(1, 64)}>
            <path d="M64 112 C46 124 44 152 58 172 C68 156 72 134 64 112 Z" fill={I.brass} stroke={I.bronze} strokeWidth="2" />
            <path d="M58 130 l-6 12 M60 146 l-6 12" stroke={I.bronze} strokeWidth="2" />
          </g>
          <g data-part="wing-right" data-wing-deg={p.wingDeg} style={wing(-1, 136)}>
            <path
              d={p.pointing ? "M136 112 C158 104 178 98 192 88 C186 106 166 126 140 136 Z" : "M136 112 C154 124 156 152 142 172 C132 156 128 134 136 112 Z"}
              fill={I.brass}
              stroke={I.bronze}
              strokeWidth="2"
            />
          </g>
          {/* Head: turns toward the look target, up to 40° */}
          <g data-part="head" data-head-max={HEAD_TURN_MAX_DEG} style={head}>
            <path d="M58 84 C56 52 76 36 100 36 C124 36 144 52 142 84 C140 104 122 112 100 112 C78 112 60 104 58 84 Z" fill={I.bronze} stroke={I.brass} strokeWidth="2.5" />
            {/* Little ear tufts made of brass plates */}
            <path d="M66 50 L60 30 L80 42 Z M134 50 L140 30 L120 42 Z" fill={I.brass} stroke={I.bronze} strokeWidth="1.5" />
            <Eye cx={80} moving={moving} />
            <Eye cx={120} moving={moving} />
            {/* A small rounded beak */}
            <path d="M94 90 C97 86 103 86 106 90 C104 98 101 102 100 103 C99 102 96 98 94 90 Z" fill={I.amberLight} stroke={I.bronze} strokeWidth="1.2" />
          </g>
        </g>
      </g>
    </svg>
  );
}
