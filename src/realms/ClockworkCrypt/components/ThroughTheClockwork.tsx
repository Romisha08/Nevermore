import { useEffect } from "react";
import { motion } from "framer-motion";

import { CRYPT_INK as I } from "../content/palette";

/** Total length (design §5.3: 2.2 s) and the Still cross-fade (0.4 s). */
export const CLOCKWORK_MS = 2200;
export const CLOCKWORK_STILL_MS = 400;
/** The gears' one-off turn: 0.9 s, 60° (design §5.3). */
export const GEAR_TURN = { seconds: 0.9, deg: 60, delay: 0.2 } as const;
/** The camera travels forward through the gap: zoom 1.5 → 1.06 → 1. */
export const TRAVEL_ZOOM = [1.5, 1.06, 1] as const;

/** Three gear faces that meet in the middle and part like a door (angles in degrees). */
const GEARS = [
  { angle: -90, teeth: 18, colour: I.brass, spin: 1 },
  { angle: 30, teeth: 16, colour: I.bronze, spin: -1 },
  { angle: 150, teeth: 20, colour: I.copper, spin: -1 },
] as const;

function gearPath(teeth: number, r: number): string {
  const out: string[] = [];
  for (let k = 0; k < teeth * 2; k++) {
    const a0 = (k / (teeth * 2)) * Math.PI * 2;
    const a1 = ((k + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = k % 2 ? r : r * 1.09;
    out.push(`${k === 0 ? "M" : "L"}${(Math.cos(a0) * rr).toFixed(1)} ${(Math.sin(a0) * rr).toFixed(1)} L${(Math.cos(a1) * rr).toFixed(1)} ${(Math.sin(a1) * rr).toFixed(1)}`);
  }
  return `${out.join(" ")} Z`;
}

/** One flat gear face with a thin extrusion (a darker copy just behind it), spokes and a hub. */
function GearFace({ teeth, colour }: { teeth: number; colour: string }) {
  return (
    <svg viewBox="-110 -110 220 220" className="h-full w-full overflow-visible">
      <path d={gearPath(teeth, 96)} fill={I.navy} transform="translate(5 7)" />
      <path d={gearPath(teeth, 96)} fill={colour} stroke={I.gold} strokeWidth="2" />
      <circle r="70" fill={I.navy} opacity="0.55" />
      {[0, 60, 120].map((a) => (
        <rect key={`spoke-${String(a)}`} x="-8" y="-70" width="16" height="140" rx="4" fill={colour} transform={`rotate(${String(a)})`} />
      ))}
      <circle r="22" fill={colour} stroke={I.gold} strokeWidth="2" />
      <circle r="8" fill={I.amberLight} />
    </svg>
  );
}

export interface ThroughTheClockworkProps {
  still: boolean;
  onDone: () => void;
}

/**
 * "Through the clockwork" (design §5.3, task 4.5): from the dark veil, three gear faces turn
 * once by 60° and draw apart like a door while the view travels forward through the gap
 * (zoom 1.5 → 1.06 → 1). 2.2 s. Under Still scene, a 0.4 s cross-fade. The repeat-entry
 * transition and the fallback for every case of REQ-R13-09. Transform and opacity only.
 */
export function ThroughTheClockwork({ still, onDone }: ThroughTheClockworkProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, still ? CLOCKWORK_STILL_MS : CLOCKWORK_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [still, onDone]);

  if (still)
    return (
      <motion.div
        data-crypt-entry="fade"
        className="absolute inset-0 bg-night-deep"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: CLOCKWORK_STILL_MS / 1000, ease: "easeOut" }}
      />
    );

  const total = CLOCKWORK_MS / 1000;
  return (
    <div data-crypt-entry="clockwork" className="absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0 bg-night-deep" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.8, delay: 0.7, ease: "easeOut" }} />
      <motion.div
        data-crypt-travel=""
        className="absolute inset-0"
        initial={{ scale: TRAVEL_ZOOM[0], opacity: 1 }}
        animate={{ scale: [...TRAVEL_ZOOM], opacity: [1, 1, 0] }}
        transition={{ duration: total, times: [0, 0.6, 1], ease: "easeInOut" }}
      >
        {GEARS.map((g) => {
          const rad = (g.angle * Math.PI) / 180;
          return (
            <motion.div
              key={`gear-${String(g.angle)}`}
              data-crypt-gear-face=""
              className="absolute left-1/2 top-1/2 h-[62vmax] w-[62vmax]"
              style={{ marginLeft: "-31vmax", marginTop: "-31vmax" }}
              initial={{ x: `${String(Math.cos(rad) * 24)}vmax`, y: `${String(Math.sin(rad) * 24)}vmax`, rotate: 0 }}
              animate={{ x: `${String(Math.cos(rad) * 80)}vmax`, y: `${String(Math.sin(rad) * 80)}vmax`, rotate: g.spin * GEAR_TURN.deg }}
              transition={{ duration: GEAR_TURN.seconds, delay: GEAR_TURN.delay, ease: "easeInOut" }}
            >
              <GearFace teeth={g.teeth} colour={g.colour} />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
