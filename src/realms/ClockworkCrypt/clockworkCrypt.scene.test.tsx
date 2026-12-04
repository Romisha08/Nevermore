import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useProgressStore } from "@core/progress/progressStore";
import { RealmRoute } from "@core/routing/RealmRoute";
import { MAX_LINE_WORDS, findForbidden, findThresholdPhrases, wordCount } from "@core/realm/feedbackCopy";
import { hotspotLayoutProblems } from "@core/realm/hotspotLayout";
import { TEST_STAGES, setPageHidden, trackListeners } from "@core/realm/testKit";
import { renderRealm } from "@ui/RealmShell/__fixtures__/renderRealm";
import { CRYPT_FOREGROUND_RECTS } from "./content/layers";
import { CHARACTER_BUTTON_OFFSET, CURIOSITIES, HOTSPOTS, HOTSPOT_HIT_DIAMETER, TICK_TOCK_AT } from "./content/layout";
import { ACTIVITY_TEXT, ALL_CRYPT_LINES } from "./content/lines";
import { CRYPT_ACTIVITIES, clockworkCryptSpec } from "./clockworkCryptSpec";

vi.mock("howler", async () => (await import("@core/realm/testKit")).howlerStub());
vi.mock("framer-motion", async () => (await import("@core/realm/testKit")).framerStub());
vi.setConfig({ testTimeout: 20_000 });

// Task 4.1: the Crypt hub inside the shell (REQ-R02-02, R02-03, R05-05).
const REALM = "clockwork-crypt";

await Promise.all([
  import("./scene"),
  import("./challenges/RepairTheGears/RepairTheGears"),
  import("./challenges/NumberBridge/NumberBridge"),
  import("./challenges/BalancingMachine/BalancingMachine"),
]);

beforeEach(() => {
  vi.useFakeTimers();
  useProgressStore.getState().resetProgress();
  setPageHidden(false);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};
const tray = (id: string) => {
  const el = document.querySelector<HTMLButtonElement>(`[data-tray="${id}"]`);
  if (!el) throw new Error(`no tray ${id}`);
  return el;
};
async function enter(options?: Parameters<typeof renderRealm>[1]) {
  const view = renderRealm(clockworkCryptSpec, options);
  fireEvent.keyDown(window, { key: "Enter" });
  await flush();
  return view;
}

describe("Clockwork Crypt language (REQ-R04-06, R02-11)", () => {
  it.each(ALL_CRYPT_LINES.map((l) => [l]))('"%s" is kind, short and never mentions a threshold', (line) => {
    expect(findForbidden(line), line).toEqual([]);
    expect(findThresholdPhrases(line), line).toEqual([]);
    expect(wordCount(line), line).toBeLessThanOrEqual(MAX_LINE_WORDS);
  });
  it("activity titles have 4 words or fewer", () => {
    for (const a of Object.values(ACTIVITY_TEXT)) expect(wordCount(a.title)).toBeLessThanOrEqual(4);
  });
});

describe("Clockwork Crypt hub layout (REQ-R02-03)", () => {
  it("the three hotspots and Tick-Tock's button pass the layout checks together", () => {
    const circles = [
      ...Object.entries(HOTSPOTS).map(([id, p]) => ({ id, ...p, diameter: HOTSPOT_HIT_DIAMETER })),
      { id: "tick-tock", x: TICK_TOCK_AT.x, y: TICK_TOCK_AT.y - CHARACTER_BUTTON_OFFSET },
    ];
    expect(hotspotLayoutProblems(circles, CRYPT_FOREGROUND_RECTS)).toEqual([]);
  });
  it("no curiosity overlaps an activity hotspot or Tick-Tock's button", () => {
    const others = [
      ...Object.values(HOTSPOTS).map((p) => ({ ...p, r: HOTSPOT_HIT_DIAMETER / 2 })),
      { x: TICK_TOCK_AT.x, y: TICK_TOCK_AT.y - CHARACTER_BUTTON_OFFSET, r: 62 },
    ];
    for (const c of CURIOSITIES)
      for (const o of others) expect(Math.hypot(c.x - o.x, c.y - o.y), c.id).toBeGreaterThanOrEqual(62 + o.r);
  });
  it("defines the three Crypt activities with the approved hotspots", () => {
    expect(CRYPT_ACTIVITIES.map((a) => a.id)).toEqual(["repair-the-gears", "number-bridge", "balancing-machine"]);
    for (const a of CRYPT_ACTIVITIES) {
      expect(a.hotspot.x).toBe(HOTSPOTS[a.id as keyof typeof HOTSPOTS].x);
      expect(a.focus.zoom).toBeLessThanOrEqual(1.35);
    }
  });
});

describe("The Clockwork Crypt hub (task 4.1)", () => {
  it("opens from the realm route, with one h1, Back, three activities and the lanterns", async () => {
    render(
      <MemoryRouter initialEntries={[`/realm/${REALM}`]}>
        <Routes>
          <Route path="/realm/:realmId" element={<RealmRoute />} />
          <Route path="/atlas" element={<p>Atlas page</p>} />
        </Routes>
      </MemoryRouter>,
    );
    for (let i = 0; i < 20 && !document.querySelector(`[data-realm="${REALM}"]`); i++) await flush(10);
    expect(screen.getByRole("heading", { level: 1, name: "The Clockwork Crypt" })).toBeInTheDocument();
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Back to the Atlas" })).toBeInTheDocument();
    expect(document.querySelectorAll("[data-tray]")).toHaveLength(3);
    expect(document.querySelector("[data-crypt-env]")).toHaveAttribute("data-level", "0");
  });

  it("greets a first visit through Tick-Tock, and the curiosities are buttons", async () => {
    await enter();
    expect(document.querySelector("[data-live-announcer]")).toHaveTextContent("Tick-Tock: Hello, little engineer!");
    for (const c of CURIOSITIES) expect(screen.getByRole("button", { name: c.label })).toBeInTheDocument();
  });

  it.each(["repair-the-gears", "number-bridge", "balancing-machine"])("opening %s shows a close-up, and Escape brings focus back", async (id) => {
    await enter();
    tray(id).focus();
    fireEvent.click(tray(id));
    for (let i = 0; i < 20 && !document.querySelector("[data-activity-view]"); i++) await flush(10);
    expect(document.querySelector(`[data-activity-view="${id}"]`)).not.toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    await flush();
    expect(document.querySelector("[data-activity-view]")).toBeNull();
    expect(tray(id)).toHaveFocus();
  });

  it.each(TEST_STAGES.map((s) => [s.name, s] as const))("lays out at the %s stage, with the AudioControls corner free", async (_n, stage) => {
    await enter({ stage });
    expect(document.querySelectorAll("[data-hotspot]").length).toBe(3 + 1 + CURIOSITIES.length);
    expect(document.querySelector("[data-tray]")?.closest('[class*="right-[84px]"]')).not.toBeNull();
  });

  it.each([0, 1, 2, 3] as const)("shows restoration level %i from saved progress", async (level) => {
    await enter({ level });
    expect(document.querySelector("[data-crypt-env]")).toHaveAttribute("data-level", String(level));
  });

  it("Still scene and lite keep every control, and Still runs no loops", async () => {
    await enter({ still: true, lite: true, level: 3 });
    const stage = document.querySelector("[data-realm-stage]");
    expect(stage).toHaveAttribute("data-still", "true");
    expect(stage?.innerHTML).not.toMatch(/animate-/);
    expect(document.querySelectorAll("[data-tray]")).toHaveLength(3);
  });

  it("mounting and unmounting 10 times leaves no listeners or timers behind", async () => {
    const before = vi.getTimerCount();
    const listeners = trackListeners();
    try {
      for (let i = 0; i < 10; i++) {
        const view = await enter();
        view.unmount();
      }
      expect(listeners.net()).toBe(0);
    } finally {
      listeners.restore();
    }
    expect(vi.getTimerCount()).toBe(before);
  });
});
