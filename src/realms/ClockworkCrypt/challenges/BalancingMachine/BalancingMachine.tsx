import { useEffect, useMemo, useRef, useState } from "react";

import { pickContent } from "@core/realm/contentPicker";
import { useRealmAudio } from "@core/realm/hooks/useRealmAudio";
import type { ActivityViewProps } from "@core/realm/types";

import { BALANCE_LINES } from "../../content/lines";
import { BOARD_PANEL, DEMO_MS, DemoBadge, boardStyle } from "../BoardParts";
import { ItemButton, Scale } from "./BalanceParts";
import { BALANCES } from "./content";
import { balanceDelta, helpfulTrayItem, notYetStep, spareTrayItem, tiltDeg, tiltSide } from "./rules";

/** The level celebration: input pauses this long before the round ends (design §6.9). */
export const LEVEL_PAUSE_MS = 800;

const SIDE_TEXT = { left: BALANCE_LINES.leftHeavier, right: BALANCE_LINES.rightHeavier, level: BALANCE_LINES.level } as const;

/**
 * The Balancing Machine (design §6.9): items sit on the left pan; the child adds items from the
 * tray to the right pan, or takes them back, until the beam is level. The beam tilts at once with
 * each change, in proportion and at most 14°, and the tilt is also said in words. Adjusting is
 * free: `notYet` is raised only on every third move that does not bring the pans closer.
 */
export default function BalancingMachine({ run, character, announce, demoRequest, still }: ActivityViewProps) {
  const play = useRealmAudio();
  const seen = useRef(new Set<string>());
  const setup = useMemo(() => pickContent(BALANCES, run.tier, run.seed, seen.current), [run.tier, run.seed]);
  const [right, setRight] = useState<number[]>([]);
  const [tray, setTray] = useState<number[]>([]);
  const [count, setCount] = useState(0);
  const [demo, setDemo] = useState(false);
  const [level, setLevel] = useState(false);

  useEffect(() => {
    seen.current.add(setup.id);
    setRight([...setup.right]);
    setTray([...setup.tray]);
    setCount(0);
    setLevel(false);
    announce(SIDE_TEXT[tiltSide(balanceDelta(setup.left, setup.right))]);
  }, [setup, announce]);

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
    if (!level) return;
    const t = setTimeout(run.fit, still ? 0 : LEVEL_PAUSE_MS);
    return () => {
      clearTimeout(t);
    };
  }, [level, still, run.fit]);

  const delta = balanceDelta(setup.left, right);
  const move = (nextRight: number[], nextTray: number[]) => {
    if (level) return;
    const after = balanceDelta(setup.left, nextRight);
    setRight(nextRight);
    setTray(nextTray);
    const step = notYetStep(delta, after, count);
    setCount(step.count);
    announce(SIDE_TEXT[tiltSide(after)]);
    if (after === 0) {
      play("realm.crypt.gear-lock");
      setLevel(true);
    } else if (step.raise) {
      announce(BALANCE_LINES.notYet);
      run.notYet();
    }
  };

  // Hint step 3: one item that is not needed leaves the tray.
  const spare = run.hintStep >= 3 ? spareTrayItem(setup.left, right, tray) : undefined;
  const helpful = helpfulTrayItem(setup.left, right, tray);
  const side = tiltSide(delta);
  return (
    <div data-activity-view="balancing-machine" data-setup={setup.id} data-level={String(level)} data-still={String(still)} style={boardStyle} className={`${BOARD_PANEL} max-w-3xl`}>
      <Scale tilt={tiltDeg(delta)} left={setup.left} right={right} kind={setup.kind} level={level} arrow={run.hintStep >= 2 && side !== "level" ? side : null} still={still} />
      <p data-tilt-text={side} className="font-body text-body text-parchment-light">
        {SIDE_TEXT[side]}
      </p>
      <ul aria-label={BALANCE_LINES.pan} className="flex min-h-touch-comfortable flex-wrap justify-center gap-space-2">
        {right.map((v, i) => (
          <li key={`r-${String(i)}`}>
            <ItemButton value={v} kind={setup.kind} where="pan" disabled={level} onPress={() => {
              move(right.filter((_, k) => k !== i), [...tray, v]);
            }} />
          </li>
        ))}
      </ul>
      <ul aria-label={BALANCE_LINES.tray} className="flex flex-wrap justify-center gap-space-2">
        {tray.map((v, i) =>
          i === spare ? null : (
            <li key={`t-${String(i)}`} className="relative">
              <ItemButton value={v} kind={setup.kind} where="tray" disabled={level} onPress={() => {
                move([...right, v], tray.filter((_, k) => k !== i));
              }} />
              {demo && i === helpful ? <DemoBadge step={1} /> : null}
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
