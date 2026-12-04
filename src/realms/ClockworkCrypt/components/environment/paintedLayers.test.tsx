import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { EnvironmentProps } from "@core/realm/types";

import { PAINTED_URLS, loadPlan, usePaintedLayers } from "./paintedLayers";
import type { Decode } from "./paintedLayers";

// Task 4.2c: the painted-layer loader (design 5.3.5, 5.3.7; REQ-R06-08, R13-12).
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const ALL: Record<string, string> = {
  "l0-sky.webp": "/a/l0.webp",
  "l1-clockhouse.webp": "/a/l1.webp",
  "l2-far-valley.webp": "/a/l2.webp",
  "l3-mid-valley.webp": "/a/l3.webp",
  "l4-ledge.webp": "/a/l4.webp",
  "l5-bridge.webp": "/a/l5.webp",
};

/** A decoder whose calls resolve or fail only when the test says so. */
function controlledDecode() {
  const calls: { url: string; resolve: () => void; reject: () => void }[] = [];
  const decode: Decode = (url) =>
    new Promise<void>((resolve, reject) => {
      calls.push({
        url,
        resolve,
        reject: () => {
          reject(new Error("broken"));
        },
      });
    });
  return { calls, decode };
}
const settle = async () => {
  await act(async () => {
    for (let i = 0; i < 8; i++) await Promise.resolve();
  });
};

describe("painted-layer loader", () => {
  it("has no painted files yet, so the hub shows the SVG baseline", () => {
    expect(PAINTED_URLS).toEqual({});
    expect(loadPlan("full")).toEqual({ first: [], later: [] });
  });

  it("plans the first-frame layers first and the rest progressively; lite loads only L0, L1 and L4", () => {
    expect(loadPlan("full", ALL)).toEqual({ first: ["l0-sky", "l1-clockhouse", "l4-ledge"], later: ["l2-far-valley", "l3-mid-valley", "l5-bridge"] });
    expect(loadPlan("lite", ALL)).toEqual({ first: ["l0-sky", "l1-clockhouse", "l4-ledge"], later: [] });
    expect(loadPlan("full", { "l3-mid-valley.webp": "/x.webp", "l6-rails.webp": "/y.webp" })).toEqual({ first: [], later: ["l3-mid-valley"] });
  });

  it("decodes the first frame together, then one later layer at a time, showing each only once decoded", async () => {
    const { calls, decode } = controlledDecode();
    const { result } = renderHook(() => usePaintedLayers("full", ALL, decode));
    await settle();
    expect(calls.map((c) => c.url)).toEqual(["/a/l0.webp", "/a/l1.webp", "/a/l4.webp"]);
    expect(result.current.size).toBe(0);
    calls[0]?.resolve();
    calls[1]?.resolve();
    await settle();
    expect([...result.current]).toEqual(["l0-sky", "l1-clockhouse"]);
    // The progressive layers wait until every first-frame layer has settled.
    expect(calls).toHaveLength(3);
    calls[2]?.resolve();
    await settle();
    expect(calls.map((c) => c.url).slice(3)).toEqual(["/a/l2.webp"]);
    calls[3]?.resolve();
    await settle();
    expect(calls.map((c) => c.url).slice(4)).toEqual(["/a/l3.webp"]);
    expect(result.current.has("l2-far-valley")).toBe(true);
  });

  it("keeps the placeholder when a file fails to decode, and carries on with the next", async () => {
    const { calls, decode } = controlledDecode();
    const { result } = renderHook(() => usePaintedLayers("full", { "l2-far-valley.webp": "/a/l2.webp", "l3-mid-valley.webp": "/a/l3.webp" }, decode));
    await settle();
    calls[0]?.reject();
    await settle();
    expect(result.current.has("l2-far-valley")).toBe(false);
    expect(calls[1]?.url).toBe("/a/l3.webp");
  });

  it("stops loading on unmount and never updates afterwards", async () => {
    const { calls, decode } = controlledDecode();
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { unmount } = renderHook(() => usePaintedLayers("full", ALL, decode));
    await settle();
    unmount();
    for (const c of calls) c.resolve();
    await settle();
    expect(calls).toHaveLength(3);
    expect(error).not.toHaveBeenCalled();
  });
});

describe("the environment swaps a decoded layer over its placeholder", () => {
  it("shows the WebP at the same box once decoded, and the SVG for every other layer", async () => {
    vi.resetModules();
    vi.doMock("./paintedLayers", async (orig) => {
      const real = await orig<typeof import("./paintedLayers")>();
      const urls = { "l1-clockhouse.webp": "/painted/l1.webp" };
      return { ...real, PAINTED_URLS: urls, usePaintedLayers: (detail: EnvironmentProps["detail"]) => real.usePaintedLayers(detail, urls, () => Promise.resolve()) };
    });
    const { CryptEnvironment } = await import("../CryptEnvironment");
    const props: EnvironmentProps = { completed: new Set(), level: 0, focusId: null, revealing: null, poke: null, detail: "full", still: true, paused: false };
    const { container } = render(<CryptEnvironment {...props} />);
    const l1 = () => container.querySelector<HTMLImageElement>('[data-layer-art="l1-clockhouse"]');
    const before = l1()?.getAttribute("style");
    expect(l1()).toHaveAttribute("data-layer-kind", "svg");
    await settle();
    expect(l1()).toHaveAttribute("data-layer-kind", "webp");
    expect(l1()?.getAttribute("src")).toBe("/painted/l1.webp");
    expect(l1()?.getAttribute("style")).toBe(before);
    for (const id of ["l0-sky", "l2-far-valley", "l3-mid-valley", "l4-ledge", "l5-bridge", "l6-rails"])
      expect(container.querySelector(`[data-layer-art="${id}"]`), id).toHaveAttribute("data-layer-kind", "svg");
    expect(container.querySelector('[data-layer-art="l7-vignette"]')).toHaveAttribute("data-layer-kind", "css");
    vi.doUnmock("./paintedLayers");
  });
});
