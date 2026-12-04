import { beforeEach, describe, expect, it, vi } from "vitest";

import { activateProfile, useActiveProfile } from "@core/profiles";

vi.mock("howler", async () => ({
  Howl: (await import("@/scenes/Atlas/atlasSceneTestKit")).FakeHowl,
  Howler: { volume: () => 1, mute: () => undefined },
}));
vi.mock("framer-motion", async () =>
  (await import("@/scenes/Atlas/atlasSceneTestKit")).framerStub(),
);
import { freshDevice, mustCreate } from "@core/profiles/profileTestKit";

import { endTurnOnOpeningRoutes } from "./endTurn";

type Listener = (state: { location: { pathname: string } }) => void;

function fakeRouter(pathname: string) {
  const listeners = new Set<Listener>();
  const router = {
    state: { location: { pathname } },
    subscribe: (fn: Listener) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    go: (to: string) => {
      router.state = { location: { pathname: to } };
      for (const l of listeners) l(router.state);
    },
    listeners,
  };
  return router;
}

beforeEach(async () => {
  await freshDevice();
  await activateProfile(mustCreate("Ada", "moon"));
});

describe("endTurnOnOpeningRoutes (REQ-P01-06)", () => {
  it.each(["/", "/intro", "/intro/"])(
    "ends the turn on arrival at %s",
    (path) => {
      const router = fakeRouter("/atlas");
      endTurnOnOpeningRoutes(router);
      expect(useActiveProfile.getState().id).not.toBeNull();
      router.go(path);
      expect(useActiveProfile.getState().id).toBeNull();
    },
  );

  it.each(["/atlas", "/realm/hollow-hearth", "/somewhere"])(
    "keeps the explorer on %s",
    (path) => {
      const router = fakeRouter("/atlas");
      endTurnOnOpeningRoutes(router);
      router.go(path);
      expect(useActiveProfile.getState().status).toBe("ready");
    },
  );

  it("ends the turn when the app starts on the Opening, and can stop watching", () => {
    const router = fakeRouter("/");
    const stop = endTurnOnOpeningRoutes(router);
    expect(useActiveProfile.getState().id).toBeNull();
    stop();
    expect(router.listeners.size).toBe(0);
  });

  it("the app attaches it to the real browser router without changing the / and /intro elements", async () => {
    const { router } = await import("./routes");
    const { OpeningScene } = await import("@/scenes/Opening");
    const { SocietyIntroScene } = await import("@/scenes/SocietyIntro");
    const el = (p: string) =>
      (
        router.routes.find((r) => r.path === p)?.element as
          | { type?: unknown }
          | undefined
      )?.type;
    expect(el("/")).toBe(OpeningScene);
    expect(el("/intro")).toBe(SocietyIntroScene);
    router.dispose();
  });
});
