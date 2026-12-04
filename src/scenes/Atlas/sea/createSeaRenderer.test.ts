import { afterEach, describe, expect, it, vi } from "vitest";

import {
  activeSeaContexts,
  canvasScale,
  createSeaRenderer,
  MAX_PIXELS,
} from "./createSeaRenderer";
import type { SeaRenderer } from "./createSeaRenderer";
import { canvasWith, fakeFrames, fakeGl } from "./fakeWebGl";

const made: SeaRenderer[] = [];
function make(gl: unknown, frames = fakeFrames(), doc?: Document) {
  const canvas = canvasWith(gl);
  const result = createSeaRenderer(canvas, {
    requestFrame: frames.requestFrame,
    cancelFrame: frames.cancelFrame,
    doc,
  });
  if (result.ok) made.push(result.renderer);
  return { canvas, result, frames };
}

afterEach(() => {
  for (const r of made.splice(0)) r.dispose();
  vi.restoreAllMocks();
});

describe("createSeaRenderer (task D2)", () => {
  it("returns a failure reason when WebGL is unavailable", () => {
    expect(make(null).result).toEqual({ ok: false, reason: "no-webgl" });
  });

  it("asks for a low-power context that refuses software rendering", () => {
    const { gl } = fakeGl();
    const { canvas } = make(gl);
    // The fake getContext is an own property of the canvas (see fakeWebGl.ts).
    const getContext = Object.getOwnPropertyDescriptor(canvas, "getContext")
      ?.value as ReturnType<typeof vi.fn>;
    expect(getContext).toHaveBeenCalledWith(
      "webgl",
      expect.objectContaining({
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: true,
      }),
    );
  });

  it("refuses a software renderer and releases the context", () => {
    const { gl, loseContext } = fakeGl({ renderer: "Google SwiftShader" });
    expect(make(gl).result).toEqual({ ok: false, reason: "software" });
    expect(loseContext).toHaveBeenCalled();
    expect(activeSeaContexts()).toBe(0);
  });

  it("falls back with one warning when the shader does not compile", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { gl, loseContext } = fakeGl({ compiles: false });
    expect(make(gl).result).toEqual({ ok: false, reason: "compile" });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(loseContext).toHaveBeenCalled();
  });

  it("uses mediump with the same code where highp is missing", () => {
    const { gl, sources } = fakeGl({ highp: false });
    make(gl);
    expect(sources.some((s) => s.includes("precision mediump float"))).toBe(
      true,
    );
  });

  it("allows only one WebGL context at a time, and dispose releases it", () => {
    const first = make(fakeGl().gl);
    expect(first.result.ok).toBe(true);
    expect(activeSeaContexts()).toBe(1);
    expect(make(fakeGl().gl).result).toEqual({ ok: false, reason: "busy" });
    const { gl, loseContext } = fakeGl();
    for (const r of made.splice(0)) r.dispose();
    expect(activeSeaContexts()).toBe(0);
    const again = make(gl);
    expect(again.result.ok).toBe(true);
    made.splice(0).forEach((r) => {
      r.dispose();
    });
    expect(loseContext).toHaveBeenCalledTimes(1);
  });

  it("caps the canvas at 1 million pixels, half size where smaller, never below a quarter", () => {
    expect(canvasScale(1280, 720)).toBe(0.5);
    const s4k = canvasScale(3840, 2160);
    expect(3840 * s4k * 2160 * s4k).toBeLessThanOrEqual(MAX_PIXELS + 1);
    expect(canvasScale(20000, 20000)).toBe(0.25);
    const { gl } = fakeGl();
    const { canvas, result } = make(gl);
    if (!result.ok) throw new Error("expected a renderer");
    result.renderer.resize(3440, 1440);
    expect(canvas.width * canvas.height).toBeLessThanOrEqual(MAX_PIXELS);
  });

  it("draws at about 24 fps, not at the screen rate", () => {
    const { gl } = fakeGl();
    const { result, frames } = make(gl);
    if (!result.ok) throw new Error("expected a renderer");
    result.renderer.resize(1280, 720);
    result.renderer.start();
    frames.advance(1000);
    const draws = gl.drawArrays.mock.calls.length;
    expect(draws).toBeGreaterThanOrEqual(20);
    expect(draws).toBeLessThanOrEqual(25);
  });

  it("draws one still frame for reduced motion and never starts a loop", () => {
    const { gl } = fakeGl();
    const { result, frames } = make(gl);
    if (!result.ok) throw new Error("expected a renderer");
    result.renderer.resize(1280, 720);
    result.renderer.renderOnce();
    frames.advance(1000);
    expect(gl.drawArrays).toHaveBeenCalledTimes(1);
    expect(frames.pending()).toBe(0);
  });

  it("pauses while the page is hidden", () => {
    const doc = {
      hidden: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    const { gl } = fakeGl();
    const { result, frames } = make(
      gl,
      fakeFrames(),
      doc as unknown as Document,
    );
    if (!result.ok) throw new Error("expected a renderer");
    result.renderer.resize(1280, 720);
    result.renderer.start();
    frames.advance(200);
    doc.hidden = true;
    const onVisibility = doc.addEventListener.mock.calls[0][1] as () => void;
    onVisibility();
    const before = gl.drawArrays.mock.calls.length;
    frames.advance(1000);
    expect(gl.drawArrays.mock.calls.length).toBe(before);
  });

  it("calls the fallback once when the context is lost, and stops drawing", () => {
    const { gl } = fakeGl();
    const { canvas, result, frames } = make(gl);
    if (!result.ok) throw new Error("expected a renderer");
    const lost = vi.fn();
    result.renderer.onLost(lost);
    result.renderer.resize(1280, 720);
    result.renderer.start();
    frames.advance(100);
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    const before = gl.drawArrays.mock.calls.length;
    frames.advance(1000);
    expect(lost).toHaveBeenCalledTimes(1);
    expect(gl.drawArrays.mock.calls.length).toBe(before);
  });

  it("reports its first frame, and stores camera values for the next draw", () => {
    const { gl } = fakeGl();
    const { result } = make(gl);
    if (!result.ok) throw new Error("expected a renderer");
    const first = vi.fn();
    result.renderer.onFirstFrame(first);
    result.renderer.resize(1000, 800);
    result.renderer.setCamera(100, 50, 0.4);
    expect(gl.drawArrays).not.toHaveBeenCalled();
    result.renderer.renderOnce();
    expect(first).toHaveBeenCalledTimes(1);
    // Camera values arrive in CSS px and are scaled to canvas px (half size here).
    expect(gl.uniform2f).toHaveBeenCalledWith("uCameraOffset", 50, 25);
    expect(gl.uniform1f).toHaveBeenCalledWith("uCameraScale", 0.2);
  });
});
