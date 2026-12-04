import { StrictMode, useEffect } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useSceneSequence } from "./useSceneSequence";
import type { Beat } from "./useSceneSequence";

type Phase = "entry" | "storm" | "approach" | "doors" | "ready";

const BEATS: readonly Beat<Phase>[] = [
  { phase: "storm", at: 0 },
  { phase: "approach", at: 2500 },
  { phase: "doors", at: 6500 },
  { phase: "ready", at: 10500 },
];

function renderSequence() {
  return renderHook(() => useSceneSequence<Phase>("entry", BEATS));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useSceneSequence", () => {
  it("stays on the initial phase until start()", () => {
    const { result } = renderSequence();
    expect(result.current.phase).toBe("entry");
    expect(result.current.started).toBe(false);

    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(result.current.phase).toBe("entry");
  });

  it("reaches each phase exactly at its time, not 1 ms earlier", () => {
    const { result } = renderSequence();
    act(() => {
      result.current.start();
    });
    expect(result.current.started).toBe(true);
    expect(result.current.phase).toBe("storm");

    act(() => {
      vi.advanceTimersByTime(2499);
    });
    expect(result.current.phase).toBe("storm");
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.phase).toBe("approach");

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(result.current.phase).toBe("approach");
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.phase).toBe("doors");

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(result.current.phase).toBe("ready");
    expect([...result.current.elapsedPhases]).toEqual([
      "entry",
      "storm",
      "approach",
      "doors",
      "ready",
    ]);
  });

  it("start() called twice does not schedule the beats twice", () => {
    const { result } = renderSequence();
    act(() => {
      result.current.start();
    });
    const timers = vi.getTimerCount();
    act(() => {
      result.current.start();
    });
    expect(vi.getTimerCount()).toBe(timers);
  });

  it("skipTo marks earlier phases reached and cancels pending beats", () => {
    const { result } = renderSequence();
    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      result.current.skipTo("ready");
    });
    expect(result.current.phase).toBe("ready");
    expect(result.current.elapsedPhases.has("approach")).toBe(true);
    expect(result.current.elapsedPhases.has("doors")).toBe(true);
    expect(vi.getTimerCount()).toBe(0);

    // No pending beat can pull the phase back afterwards.
    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(result.current.phase).toBe("ready");
  });

  it("skipTo before start() still counts as started", () => {
    const { result } = renderSequence();
    act(() => {
      result.current.skipTo("ready");
    });
    expect(result.current.started).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("goTo changes phase immediately and cancels pending beats", () => {
    const { result } = renderSequence();
    act(() => {
      result.current.start();
    });
    act(() => {
      result.current.goTo("doors");
    });
    expect(result.current.phase).toBe("doors");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("still runs the beats when start() is called from a mount effect under StrictMode", () => {
    // StrictMode (dev) mounts, unmounts and remounts effects. The unmount clears
    // the timers, so the remount's start() must schedule them again.
    const { result } = renderHook(
      () => {
        const sequence = useSceneSequence<Phase>("entry", BEATS);
        const { start } = sequence;
        useEffect(() => {
          start();
        }, [start]);
        return sequence;
      },
      { wrapper: StrictMode },
    );
    expect(result.current.phase).toBe("storm");
    act(() => {
      vi.advanceTimersByTime(10500);
    });
    expect(result.current.phase).toBe("ready");
  });

  it("leaves no timers after unmount, so no state updates can follow", () => {
    const { result, unmount } = renderSequence();
    act(() => {
      result.current.start();
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmount();
    expect(vi.getTimerCount()).toBe(0);

    const errors = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});
