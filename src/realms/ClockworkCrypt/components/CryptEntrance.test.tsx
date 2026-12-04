import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useProgressStore } from "@core/progress/progressStore";
import { setPageHidden, trackListeners } from "@core/realm/testKit";
import { renderRealm } from "@ui/RealmShell/__fixtures__/renderRealm";

import { clockworkCryptSpec } from "../clockworkCryptSpec";
import type { PlayerCallbacks } from "../entrance/player";
import { cryptSession } from "./cryptSession";
import { CLOCKWORK_MS } from "./ThroughTheClockwork";
import { READY_MS } from "./CinematicEntrance";
import { REPLAY_LABEL } from "./ReplayEntrance";

vi.mock("howler", async () =>
  (await import("@core/realm/testKit")).howlerStub(),
);
vi.mock("framer-motion", async () =>
  (await import("@core/realm/testKit")).framerStub(),
);
vi.setConfig({ testTimeout: 20_000 });

// Task 4.5a and 4.5e: the entry engine, the flag, the fallbacks, skip, the replay control and
// clean-up (REQ-R13-08, R13-09, R13-14, R13-20, R13-21, R13-25). The Three.js player is replaced
// by a fake that reports frames, so no GPU is needed; WebGL is reported as available.

const fake = vi.hoisted(() => ({
  players: [] as { cb: PlayerCallbacks; stopped: boolean }[],
  failBeforeShown: false,
  live: 0,
}));

vi.mock("../entrance/player", () => ({
  startPlayer: (_canvas: HTMLCanvasElement, cb: PlayerCallbacks) => {
    const p = { cb, stopped: false };
    fake.players.push(p);
    fake.live += 1;
    if (fake.failBeforeShown) cb.onEnd("error");
    else cb.onShown();
    return {
      stop: () => {
        if (!p.stopped) fake.live -= 1;
        p.stopped = true;
      },
    };
  },
}));

vi.mock("../entrance/entranceDecision", async (importOriginal) => {
  const real =
    await importOriginal<typeof import("../entrance/entranceDecision")>();
  return {
    ...real,
    decideCryptEntry: (base: Parameters<typeof real.decideCryptEntry>[0]) =>
      real.decideEntry({
        ...base,
        saveData: false,
        lowPower: false,
        hidden: false,
        webgl: "ok",
      }),
  };
});

const REALM = "clockwork-crypt";
const seen = () => useProgressStore.getState().entranceSeen[REALM];
const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};
const mode = () =>
  document
    .querySelector("[data-crypt-entry]")
    ?.getAttribute("data-crypt-entry") ?? null;
const last = () => {
  if (fake.players.length === 0) throw new Error("no player started");
  return fake.players[fake.players.length - 1];
};

beforeEach(() => {
  vi.useFakeTimers();
  useProgressStore.getState().resetProgress();
  cryptSession.resetForTests();
  setPageHidden(false);
  fake.players.length = 0;
  fake.failBeforeShown = false;
  fake.live = 0;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the first entry (REQ-R13-08, R13-21)", () => {
  it("plays the cinematic, then marks it seen and starts the reveal with six crossing birds", async () => {
    renderRealm(clockworkCryptSpec);
    await flush();
    expect(mode()).toBe("cinematic");
    expect(document.querySelector("canvas[data-crypt-canvas]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(seen()).toBe(false);
    act(() => {
      last().cb.onCaption(2);
    });
    const caption = document.querySelector("[data-crypt-caption]");
    expect(caption).toHaveAttribute("role", "status");
    expect(caption).toHaveAttribute("aria-live", "polite");
    expect(caption).toHaveTextContent(
      "A golden watch opens into the Clockwork Crypt.",
    );
    act(() => {
      last().cb.onReveal();
      last().cb.onEnd("done");
    });
    await flush();
    expect(mode()).toBeNull();
    expect(seen()).toBe(true);
    expect(document.querySelector("[data-crossing-birds]")).toHaveAttribute(
      "data-crossing-birds",
      "6",
    );
    expect(last().stopped).toBe(true);
  });

  it("has a 44 px Skip button outside the aria-hidden layer; a key press skips and marks it seen", async () => {
    renderRealm(clockworkCryptSpec);
    await flush();
    const skip = screen.getByRole("button", { name: "Skip" });
    expect(skip.closest("[aria-hidden='true']")).toBeNull();
    expect(skip.className).toMatch(/min-h-touch-min/);
    expect(skip.className).toMatch(/min-w-touch-min/);
    fireEvent.keyDown(window, { key: " " });
    await flush();
    expect(mode()).toBeNull();
    expect(seen()).toBe(true);
    expect(fake.live).toBe(0);
  });

  it("does not write the flag while the cinematic is still playing (a reload would play it again)", async () => {
    renderRealm(clockworkCryptSpec);
    await flush(3000);
    expect(mode()).toBe("cinematic");
    expect(seen()).toBe(false);
  });

  it("falls back to the CSS transition when the entrance is not ready in 2 s, and leaves the flag false", async () => {
    renderRealm(clockworkCryptSpec);
    // Fire the 2 s ready timer before the player module's import can settle.
    act(() => {
      vi.advanceTimersByTime(READY_MS + 1);
    });
    await flush();
    expect(mode()).toBe("clockwork");
    await flush(CLOCKWORK_MS);
    expect(mode()).toBeNull();
    expect(seen()).toBe(false);
  });

  it("falls back to CSS when the player fails before its first frame", async () => {
    fake.failBeforeShown = true;
    renderRealm(clockworkCryptSpec);
    await flush();
    expect(mode()).toBe("clockwork");
    await flush(CLOCKWORK_MS);
    expect(seen()).toBe(false);
  });

  it("goes straight to the valley on a failure after it was shown, without marking it or crossing birds", async () => {
    renderRealm(clockworkCryptSpec);
    await flush();
    act(() => {
      last().cb.onEnd("context-lost");
    });
    await flush();
    expect(mode()).toBeNull();
    expect(seen()).toBe(false);
    expect(document.querySelector("[data-crossing-birds]")).toBeNull();
  });
});

describe("other entries (REQ-R13-09)", () => {
  it("a repeat entry plays the 2.2 s CSS transition and never starts the player", async () => {
    useProgressStore.getState().markEntranceSeen(REALM);
    renderRealm(clockworkCryptSpec);
    await flush();
    expect(mode()).toBe("clockwork");
    await flush(CLOCKWORK_MS);
    expect(mode()).toBeNull();
    expect(fake.players).toHaveLength(0);
    expect(document.querySelector("[data-crossing-birds]")).toBeNull();
  });

  it.each([
    ["Still scene", { still: true }, "fade"],
    ["lite", { lite: true }, "clockwork"],
  ] as const)(
    "%s plays %s, never the cinematic, and leaves the flag false",
    async (_n, options, expected) => {
      renderRealm(clockworkCryptSpec, options);
      await flush();
      expect(mode()).toBe(expected);
      await flush(CLOCKWORK_MS);
      expect(fake.players).toHaveLength(0);
      expect(seen()).toBe(false);
    },
  );

  it("after resetProgress the cinematic plays again", async () => {
    useProgressStore.getState().markEntranceSeen(REALM);
    useProgressStore.getState().resetProgress();
    renderRealm(clockworkCryptSpec);
    await flush();
    expect(mode()).toBe("cinematic");
  });
});

describe("Watch the entrance again (REQ-R13-25)", () => {
  async function inValley(options?: Parameters<typeof renderRealm>[1]) {
    const view = renderRealm(clockworkCryptSpec, options);
    fireEvent.keyDown(window, { key: "Enter" });
    await flush();
    return view;
  }

  it("is hidden until the entrance has been seen", async () => {
    await inValley();
    expect(screen.queryByRole("button", { name: REPLAY_LABEL })).toBeNull();
  });

  it("replays the cinematic on request without changing the flag, the world or the birds", async () => {
    useProgressStore.getState().markEntranceSeen(REALM);
    await inValley();
    const before = document
      .querySelector("[data-crypt-env]")
      ?.getAttribute("data-level");
    fireEvent.click(screen.getByRole("button", { name: REPLAY_LABEL }));
    await flush();
    expect(document.querySelector("[data-crypt-replay]")).toHaveAttribute(
      "data-crypt-replay",
      "cinematic",
    );
    act(() => {
      last().cb.onEnd("done");
    });
    await flush();
    expect(document.querySelector("[data-crypt-replay]")).toBeNull();
    expect(seen()).toBe(true);
    expect(
      document.querySelector("[data-crypt-env]")?.getAttribute("data-level"),
    ).toBe(before);
    expect(document.querySelector("[data-crossing-birds]")).toBeNull();
    expect(screen.getByRole("button", { name: REPLAY_LABEL })).toHaveFocus();
  });

  it("plays only the 0.4 s fade under Still scene, and any key skips it", async () => {
    useProgressStore.getState().markEntranceSeen(REALM);
    await inValley({ still: true });
    fireEvent.click(screen.getByRole("button", { name: REPLAY_LABEL }));
    await flush();
    expect(document.querySelector("[data-crypt-replay]")).toHaveAttribute(
      "data-crypt-replay",
      "fade",
    );
    fireEvent.keyDown(window, { key: "Escape" });
    await flush();
    expect(document.querySelector("[data-crypt-replay]")).toBeNull();
    expect(fake.players).toHaveLength(0);
  });

  it("hides while an activity is open", async () => {
    useProgressStore.getState().markEntranceSeen(REALM);
    await inValley();
    fireEvent.click(
      document.querySelector<HTMLButtonElement>(
        '[data-tray="repair-the-gears"]',
      ) ?? document.body,
    );
    await flush(50);
    expect(screen.queryByRole("button", { name: REPLAY_LABEL })).toBeNull();
  });
});

describe("clean-up (REQ-R13-13)", () => {
  it("ten mount, play and end cycles leave no player, listener or timer behind", async () => {
    const timers = vi.getTimerCount();
    const listeners = trackListeners();
    try {
      for (let i = 0; i < 10; i++) {
        useProgressStore.getState().resetProgress();
        const view = renderRealm(clockworkCryptSpec);
        await flush();
        act(() => {
          last().cb.onEnd("done");
        });
        await flush(12_000);
        view.unmount();
      }
      expect(listeners.net()).toBe(0);
    } finally {
      listeners.restore();
    }
    expect(fake.live).toBe(0);
    expect(vi.getTimerCount()).toBe(timers);
  });
});
