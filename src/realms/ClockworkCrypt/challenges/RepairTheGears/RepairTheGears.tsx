import { useEffect, useMemo, useRef, useState } from "react";

import { pickContent } from "@core/realm/contentPicker";
import { useRealmAudio } from "@core/realm/hooks/useRealmAudio";
import type { ActivityViewProps } from "@core/realm/types";

import { GEAR_LINES } from "../../content/lines";
import { BOARD_PANEL, DEMO_MS, boardStyle } from "../BoardParts";
import { GEAR_MACHINES } from "./content";
import { GearPiece, MachineRow } from "./GearParts";
import { fitsGear, fittingGear, isRepaired, remaining, strayGears } from "./rules";

/** The repaired machine runs for a moment before the round ends. */
export const RUN_MS = 900;

/**
 * Repair the Gears (design §6.7): a stopped machine has a gap of empty sockets. The child picks
 * a loose gear (tap, Enter or drag) and puts it in the gap. A gear of the right size drops in and
 * clicks; one that does not fit hovers and floats back. Tier 3 gaps need two gears in a row.
 */
export default function RepairTheGears({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio();
  const seen = useRef(new Set<string>());
  const machine = useMemo(() => pickContent(GEAR_MACHINES, run.tier, run.seed, seen.current), [run.tier, run.seed]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [held, setHeld] = useState<number | null>(null);
  const [hovering, setHovering] = useState<number | null>(null);
  const [demo, setDemo] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    seen.current.add(machine.id);
    setPlaced([]);
    setHeld(null);
    setRunning(false);
    announce(`A machine with a gap of ${String(machine.gap)} empty ${machine.gap === 1 ? "socket" : "sockets"}.`);
  }, [machine, announce]);

  useEffect(() => {
    if (demoRequest === 0) return;
    setDemo(true);
    const t = setTimeout(() => {
      setDemo(false);
    }, DEMO_MS);
    return () => {
      clearTimeout(t);
    };
  }, [demoRequest]);

  useEffect(() => {
    if (run.hintStep >= 3) character.react("point");
  }, [run.hintStep, character]);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(run.fit, still ? 0 : RUN_MS);
    return () => {
      clearTimeout(t);
    };
  }, [running, still, run.fit]);

  const put = (index: number | null = held) => {
    if (index === null || running) return;
    setHeld(null);
    const size = machine.rack[index] ?? 0;
    if (!fitsGear(machine, placed, index, run.tier)) {
      setHovering(index);
      announce(`${GEAR_LINES.notYet} The gear of ${String(size)} floats back.`);
      run.notYet();
      return;
    }
    const next = [...placed, index];
    setPlaced(next);
    setHovering(null);
    play("realm.crypt.gear-lock");
    if (isRepaired(machine, next)) {
      announce(GEAR_LINES.running);
      setRunning(true);
    } else announce(`The gear of ${String(size)} clicks in. ${GEAR_LINES.second}`);
  };

  const open = remaining(machine, placed);
  const hint = fittingGear(machine, placed, run.tier);
  const hidden = run.hintStep >= 3 ? strayGears(machine, placed, run.tier) : [];
  const numeral = run.tier >= 2;

  return (
    <div data-activity-view="repair-the-gears" data-machine={machine.id} data-still={String(still)} style={boardStyle} className={`${BOARD_PANEL} max-w-4xl`}>
      <MachineRow
        before={machine.before}
        after={machine.after}
        placed={placed.map((i) => machine.rack[i] ?? 0)}
        open={open}
        count={run.hintStep >= 2}
        demo={demo}
        running={running}
        still={still}
        onGap={() => {
          put();
        }}
      />
      {/* The tally plate: "needs 5", with hollow gear outlines at tiers 1 and 2. */}
      <p data-tally="" className="font-ui text-body font-bold text-parchment-light">
        {numeral ? `Needs ${String(open)}` : `Needs ${"○ ".repeat(open).trim()}`}
      </p>
      <ul aria-label={GEAR_LINES.rack} className="flex flex-wrap justify-center gap-space-3">
        {machine.rack.map((size, i) =>
          placed.includes(i) || hidden.includes(i) ? null : (
            <li key={`${machine.id}-${String(i)}`}>
              <GearPiece
                size={size}
                numeral={numeral}
                held={held === i}
                demo={demo && i === hint}
                hovering={hovering === i}
                still={still}
                disabled={running}
                onSelect={() => {
                  setHovering(null);
                  setHeld((h) => (h === i ? null : i));
                  announce(held === i ? "Gear put down." : `Holding the gear of ${String(size)}. Choose the gap.`);
                }}
                onDrop={() => {
                  put(i);
                }}
              />
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
