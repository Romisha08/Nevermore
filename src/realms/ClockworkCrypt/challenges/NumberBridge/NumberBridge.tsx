import { useEffect, useMemo, useRef, useState } from "react";

import { pickContent } from "@core/realm/contentPicker";
import { useRealmAudio } from "@core/realm/hooks/useRealmAudio";
import type { ActivityViewProps } from "@core/realm/types";
import { PlacementBoard } from "@ui/PlacementBoard";
import type { BoardPiece, BoardSlot } from "@ui/PlacementBoard";

import { BRIDGE_LINES, bridgeNotYet } from "../../content/lines";
import { CRYPT_INK as I } from "../../content/palette";
import { BOARD_PANEL, DEMO_MS, DemoBadge, Dots, boardStyle } from "../BoardParts";
import { BRIDGES } from "./content";
import { bridgeValues, frameLabel, numberBefore, plankFits, rackPlanks, stepLabel } from "./rules";

/** Tick-Tock walks across before the round ends. */
export const WALK_MS = 900;

function Plank({ value, dots, carved }: { value: number; dots: boolean; carved: boolean }) {
  return (
    <span className="flex flex-col items-center gap-[2px]" data-plank={value}>
      <span className="font-ui text-body font-extrabold" style={{ color: carved ? I.gold : I.ghost }}>
        {value}
      </span>
      {dots && value <= 10 ? <Dots n={value} size={4} /> : null}
    </span>
  );
}

/**
 * The Number Bridge (design §6.8): a bridge of 6 to 8 plank frames has blank frames. The child
 * fits a numbered plank from the rack into a blank frame; a plank that continues the sequence
 * locks in and the bridge extends one section. After the last plank, Tick-Tock walks across.
 */
export default function NumberBridge({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio();
  const seen = useRef(new Set<string>());
  const bridge = useMemo(() => pickContent(BRIDGES, run.tier, run.seed, seen.current), [run.tier, run.seed]);
  const values = useMemo(() => bridgeValues(bridge), [bridge]);
  const rack = useMemo(() => rackPlanks(bridge), [bridge]);
  const [locked, setLocked] = useState<number[]>([]);
  const [demo, setDemo] = useState(false);
  const [walking, setWalking] = useState(false);
  const dots = run.tier <= 2;

  useEffect(() => {
    seen.current.add(bridge.id);
    setLocked([]);
    setWalking(false);
    announce(`A bridge of ${String(bridge.length)} planks. ${values.map((v, i) => (bridge.gaps.includes(i) ? "blank" : String(v))).join(", ")}.`);
  }, [bridge, values, announce]);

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
    if (!walking) return;
    const t = setTimeout(run.fit, still ? 0 : WALK_MS);
    return () => {
      clearTimeout(t);
    };
  }, [walking, still, run.fit]);

  const open = bridge.gaps.find((g) => !locked.includes(g));
  const answer = open === undefined ? undefined : values[open];
  const fixed = useMemo(() => values.flatMap((v, i) => (bridge.gaps.includes(i) ? [] : [{ id: `fixed-${String(i)}`, value: v, frame: i }])), [values, bridge]);
  const prefilled = useMemo(() => Object.fromEntries(fixed.map((f) => [`frame-${String(f.frame)}`, f.id])), [fixed]);
  const valueOf = (pieceId: string) => (pieceId.startsWith("plank-") ? rack[Number(pieceId.slice(6))] : fixed.find((f) => f.id === pieceId)?.value);

  const pieces: BoardPiece[] = [
    ...rack.map((v, i) => ({
      id: `plank-${String(i)}`,
      label: `Plank ${String(v)}`,
      render: () => (
        <span className="relative">
          <Plank value={v} dots={dots} carved />
          {demo && v === answer ? <DemoBadge step={1} /> : null}
        </span>
      ),
    })),
    ...fixed.map((f) => ({ id: f.id, label: `Plank ${String(f.value)}`, render: () => <Plank value={f.value} dots={dots} carved={false} /> })),
  ];
  const slots: BoardSlot[] = values.map((_, i) => ({
    id: `frame-${String(i)}`,
    label: frameLabel(bridge, i),
    render: (occupant) => {
      const v = occupant ? valueOf(occupant) : undefined;
      return (
        <span className="relative">
          {v !== undefined ? <Plank value={v} dots={dots} carved={!occupant?.startsWith("fixed-")} /> : <span aria-hidden="true" className="font-ui text-body text-parchment-dark">?</span>}
          {demo && i === open ? <DemoBadge step={2} /> : null}
        </span>
      );
    },
  }));

  const onPlace = (pieceId: string, slotId: string) => {
    const frame = Number(slotId.slice("frame-".length));
    const value = valueOf(pieceId);
    const ok = value !== undefined && plankFits(bridge, frame, value);
    if (!ok) {
      announce(bridgeNotYet(numberBefore(bridge, open)));
      run.notYet();
      return false;
    }
    play("realm.crypt.gear-lock");
    const next = [...locked, frame];
    setLocked(next);
    if (bridge.gaps.every((g) => next.includes(g))) {
      announce(BRIDGE_LINES.across);
      character.react("happy");
      setWalking(true);
    }
    return true;
  };

  const extra = run.hintStep >= 3 ? rack.flatMap((v, i) => (bridge.gaps.some((g) => values[g] === v) ? [] : [`plank-${String(i)}`])).slice(0, 2) : [];
  return (
    <div data-activity-view="number-bridge" data-bridge={bridge.id} data-walking={String(walking)} data-still={String(still)} style={boardStyle} className={`${BOARD_PANEL} max-w-5xl`}>
      {/* Hint step 2: small jump arcs show the step between planks. */}
      {run.hintStep >= 2 ? (
        <p data-jumps={stepLabel(bridge)} className="font-ui text-body font-bold text-parchment-light">
          <span aria-hidden="true">{Array.from({ length: bridge.length - 1 }, () => `⌒${stepLabel(bridge)}`).join("  ")}</span>
          <span className="sr-only">{`Each jump is ${stepLabel(bridge)}.`}</span>
        </p>
      ) : null}
      <PlacementBoard
        pieces={pieces}
        slots={slots}
        prefilled={prefilled}
        onPlace={onPlace}
        announce={announce}
        still={still}
        trayLabel={BRIDGE_LINES.rack}
        hidden={extra}
        highlight={run.hintStep >= 2 && open !== undefined ? [`frame-${String(open)}`] : []}
        roundKey={`${bridge.id}-${String(run.round)}`}
      />
      {/* The bridge extends one section per plank that locks in. */}
      <div aria-hidden="true" data-bridge-sections={locked.length} className="flex h-3 w-full max-w-xl gap-[3px]">
        {bridge.gaps.map((g) => (
          <span key={`s-${String(g)}`} className="h-full flex-1 rounded" style={{ background: locked.includes(g) ? I.brass : I.nightMid, transition: still ? "none" : "background 0.4s ease-out" }} />
        ))}
      </div>
    </div>
  );
}
