import { describe, expect, it } from "vitest";

import { activityReducer, initialActivityState } from "./activityMachine";
import type { ActivityEvent, ActivityState } from "./activityMachine";

const run = (state: ActivityState, ...types: ActivityEvent["type"][]) =>
  types.reduce((s, type) => activityReducer(s, { type }), state);

const fresh = (rounds = 4) => initialActivityState(rounds, 1);

describe("activityMachine (REQ-R03-05)", () => {
  it("starts in intro and plays after start", () => {
    expect(fresh().phase).toBe("intro");
    expect(run(fresh(), "start").phase).toBe("playing");
  });

  it("a fit ends the round, next moves on, the last next completes", () => {
    let s = run(fresh(2), "start", "fit");
    expect(s.phase).toBe("roundComplete");
    s = run(s, "next");
    expect(s).toMatchObject({ phase: "playing", round: 1, tries: 0 });
    s = run(s, "fit", "next");
    expect(s.phase).toBe("complete");
    expect(s.history).toHaveLength(2);
  });

  it("notYet shows gentle feedback and counts the try; play continues", () => {
    const s = run(fresh(), "start", "notYet");
    expect(s).toMatchObject({ phase: "feedback", tries: 1 });
    expect(run(s, "next").phase).toBe("playing");
    expect(run(s, "fit").phase).toBe("roundComplete");
  });

  it('"Try a different one" is free after one try and keeps the round', () => {
    expect(run(fresh(), "start", "skip").skips).toBe(0);
    const s = run(fresh(), "start", "notYet", "notYet", "skip");
    expect(s).toMatchObject({ phase: "playing", round: 0, tries: 0, skips: 1 });
  });

  it("hint step 4 always lets the round be finished together, as a completed round", () => {
    for (let extra = 0; extra < 4; extra++) {
      const notYets = Array.from(
        { length: 4 + extra },
        () => "notYet" as const,
      );
      const s = run(fresh(), "start", ...notYets, "together");
      expect(s.phase).toBe("roundComplete");
      expect(s.history[s.history.length - 1]).toMatchObject({ guided: true });
    }
  });

  it("together is ignored before hint step 4", () => {
    expect(
      run(fresh(), "start", "notYet", "notYet", "notYet", "together").phase,
    ).toBe("feedback");
  });

  it("exit returns to intro and restarts the current round, keeping earlier rounds", () => {
    const s = run(fresh(), "start", "fit", "next", "notYet", "exit");
    expect(s).toMatchObject({ phase: "intro", round: 1, tries: 0 });
    expect(s.history).toHaveLength(1);
  });

  it("resumes from rounds already completed in this attempt", () => {
    expect(initialActivityState(4, 1, 2).round).toBe(2);
    expect(initialActivityState(4, 1, 9).round).toBe(3);
  });

  it("ignores events that do not apply to the phase", () => {
    const intro = fresh();
    for (const type of ["fit", "notYet", "skip", "together", "next"] as const)
      expect(run(intro, type)).toBe(intro);
    const done = run(fresh(1), "start", "fit", "next");
    expect(run(done, "exit")).toBe(done);
  });
});
