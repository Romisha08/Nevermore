import { useEffect } from "react";
import type { CSSProperties } from "react";
import { motion } from "framer-motion";

import { useRealmAudio } from "@core/realm/hooks/useRealmAudio";
import type { FinaleProps } from "@core/realm/types";

import { CLOCK_FACE, CRYPT_OVERLAYS } from "../content/layers";
import { CRYPT_INK as I } from "../content/palette";
import { cryptSession } from "./cryptSession";
import { Songbird } from "./environment/Songbirds";

/** The beats of design §5.3, in ms. FinaleLayer shows the captions and caps the length at 8 s. */
export const FINALE_BEATS = { lift: 0, tok: 1000, gears: 2500, birds: 4000, face: 5000, wingsEnd: 6500 } as const;
/** The soft wooden ticks: the single "tok" at 1 s, then never more often than every 1.5 s (REQ-R13-06). */
export const FINALE_TICKS_MS = [1000, 5600, 7200] as const;
export const MIN_TICK_GAP_MS = 1500;

const CX = 617 + CLOCK_FACE.lx;
const CY = CLOCK_FACE.ly;
/** Gears glow in a wave from near to far (L5, L4, L3, L2). */
const WAVE = ["gear-fore-left", "gear-fore-right", "gear-mid", "gear-far-left", "gear-far-mid", "gear-far-right"]
  .map((id) => CRYPT_OVERLAYS.find((o) => o.id === id))
  .filter((o) => o !== undefined);
/** Six brass birds lift off from the rails in three arcs. */
const BIRDS = [
  { x: 430, y: 560, dx: -260, dy: -330 },
  { x: 560, y: 545, dx: -120, dy: -380 },
  { x: 1040, y: 560, dx: 140, dy: -380 },
  { x: 1180, y: 545, dx: 280, dy: -330 },
  { x: 300, y: 700, dx: 200, dy: -460 },
  { x: 1300, y: 700, dx: -200, dy: -460 },
] as const;

const ARTBOARD = {
  width: "max(100vw, calc(100vh * 16 / 9))",
  height: "max(100vh, calc(100vw * 9 / 16))",
  left: "50%",
  top: "50%",
  transform: "translate(-50%, -50%)",
} as const;

/**
 * The Clockhouse wakes (design §5.3 finale, task 4.9): a soft "tok" at 1 s, gears glow in a wave
 * from near to far, six brass birds lift off in three arcs, the great clock face lights from the
 * centre outward and Tick-Tock spreads his wings. Under Still scene the end state shows at once.
 * Ticks stay soft and at least 1.5 s apart. Music and ambience are never touched.
 */
export function CryptFinale({ still }: FinaleProps) {
  const play = useRealmAudio();
  useEffect(() => {
    const timers = [
      ...FINALE_TICKS_MS.map((ms) =>
        setTimeout(() => {
          play("realm.crypt.gear-lock");
        }, ms),
      ),
      setTimeout(
        () => {
          play("realm.finale");
        },
        still ? 0 : FINALE_BEATS.gears,
      ),
      setTimeout(
        () => {
          cryptSession.setWings(true);
        },
        still ? 0 : FINALE_BEATS.face,
      ),
      setTimeout(() => {
        cryptSession.setWings(false);
      }, FINALE_BEATS.wingsEnd),
    ];
    return () => {
      for (const t of timers) clearTimeout(t);
      cryptSession.setWings(false);
    };
  }, [still, play]);

  const at = (ms: number) => (still ? 0 : ms / 1000);
  return (
    <div aria-hidden="true" data-crypt-finale={still ? "still" : "moving"} className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0 bg-night-deep" initial={{ opacity: still ? 0 : 0.5, y: 0 }} animate={{ opacity: 0, y: still ? 0 : 40 }} transition={{ duration: still ? 0 : 2.2, ease: "easeOut" }} />
      <svg viewBox="0 0 1600 900" className="absolute" style={ARTBOARD}>
        <defs>
          <radialGradient id="crypt-finale-face">
            <stop offset="0" stopColor={I.amberLight} stopOpacity="0.9" />
            <stop offset="0.6" stopColor={I.amber} stopOpacity="0.35" />
            <stop offset="1" stopColor={I.amber} stopOpacity="0" />
          </radialGradient>
        </defs>
        {WAVE.map((g, i) => (
          <motion.circle key={g.id} data-finale-gear={g.id} cx={g.x} cy={g.y} r={g.width * 0.55} fill="none" stroke={I.gold} strokeWidth="6" initial={{ opacity: still ? 0.35 : 0 }} animate={{ opacity: still ? 0.35 : [0, 0.6, 0.35] }} transition={{ duration: still ? 0 : 1.2, delay: at(FINALE_BEATS.gears + i * 220) }} />
        ))}
        <g data-finale-face="" style={{ transformOrigin: `${String(CX)}px ${String(CY)}px`, transformBox: "view-box", animation: still ? undefined : `crypt-face-light 1.4s ease-out ${String(FINALE_BEATS.face / 1000)}s both` }}>
          <circle cx={CX} cy={CY} r={CLOCK_FACE.r * 1.6} fill="url(#crypt-finale-face)" />
        </g>
        {still
          ? null
          : BIRDS.map((b, i) => (
              <g
                key={`bird-${String(i)}`}
                data-finale-bird=""
                style={{ "--lift-x": `${String(b.dx)}px`, "--lift-y": `${String(b.dy)}px`, animation: `crypt-bird-lift 2.6s ease-in-out ${String(FINALE_BEATS.birds / 1000 + (i % 3) * 0.2)}s both` } as CSSProperties}
              >
                <g transform={`translate(${String(b.x)} ${String(b.y)}) scale(0.9)`}>
                  <Songbird flying dir={b.dx < 0 ? -1 : 1} />
                </g>
              </g>
            ))}
      </svg>
    </div>
  );
}
