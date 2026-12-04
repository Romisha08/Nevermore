// Spec 04 task 4.0, gate spike harness. Throw-away (design 5.3.4).
// Decides WebGL or CSS, lazy-loads the entrance chunk only when WebGL is chosen, and exposes
// counters for the release gate (live WebGL contexts, net event listeners).
import type { EntranceHandle } from "./entrance";

// --- Instrumentation (harness only) -------------------------------------------------------
const liveContexts = new Set<HTMLCanvasElement | OffscreenCanvas>();
const origGetContext = HTMLCanvasElement.prototype.getContext;
const origAdd = EventTarget.prototype.addEventListener;
const origRemove = EventTarget.prototype.removeEventListener;
let netListeners = 0;
const registered = new WeakMap<object, Set<string>>();
const keyOf = (type: string, capture: boolean) => `${type}|${String(capture)}`;
const capOf = (o?: boolean | AddEventListenerOptions) =>
  typeof o === "boolean" ? o : !!o?.capture;

EventTarget.prototype.addEventListener = function (type, fn, o) {
  if (fn) {
    const set = registered.get(fn) ?? new Set<string>();
    const k = keyOf(type, capOf(o));
    if (!set.has(k)) {
      set.add(k);
      registered.set(fn, set);
      netListeners++;
    }
  }
  return origAdd.call(this, type, fn, o);
};
EventTarget.prototype.removeEventListener = function (type, fn, o) {
  if (fn) {
    const set = registered.get(fn);
    const k = keyOf(type, capOf(o));
    if (set?.delete(k)) netListeners--;
  }
  return origRemove.call(this, type, fn, o);
};
HTMLCanvasElement.prototype.getContext = function (
  this: HTMLCanvasElement,
  id: string,
  attrs?: unknown,
) {
  const ctx = (
    origGetContext as (
      this: HTMLCanvasElement,
      a: string,
      b?: unknown,
    ) => RenderingContext | null
  ).call(this, id, attrs);
  if (ctx && (id === "webgl" || id === "webgl2") && !liveContexts.has(this)) {
    liveContexts.add(this);
    origAdd.call(this, "webglcontextlost", () => liveContexts.delete(this));
  }
  return ctx;
} as typeof HTMLCanvasElement.prototype.getContext;

// --- Decision (the real one is built in 4.5a; same conditions as REQ-R13-09) ---------------
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
export type Decision = { mode: "webgl" } | { mode: "css"; reason: string };

export function decide(): Decision {
  const q = new URLSearchParams(location.search);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    return { mode: "css", reason: "reduced-motion" };
  if (q.has("still")) return { mode: "css", reason: "still" };
  if (q.has("lite")) return { mode: "css", reason: "lite" };
  const conn = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  if (conn?.saveData) return { mode: "css", reason: "save-data" };
  if (document.hidden) return { mode: "css", reason: "hidden" };
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2");
  if (!gl) return { mode: "css", reason: "no-webgl2" };
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(
    info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "",
  );
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (SOFTWARE.test(renderer))
    return { mode: "css", reason: `software:${renderer}` };
  return { mode: "webgl" };
}

// --- CSS fallback (stand-in for the 2.2 s "Through the clockwork" built in 4.5) ------------
function playCss(host: HTMLElement): Promise<void> {
  const el = document.createElement("div");
  el.dataset.cssFallback = "";
  el.setAttribute("aria-hidden", "true");
  el.className = "css-entrance";
  el.innerHTML = '<i class="r r1"></i><i class="r r2"></i><i class="r r3"></i>';
  host.appendChild(el);
  return new Promise((done) =>
    setTimeout(() => {
      el.remove();
      done();
    }, 2200),
  );
}

// --- Entrance control ---------------------------------------------------------------------
const host = document.getElementById("stage") as HTMLElement;
let current: EntranceHandle | null = null;
const READY_MS = 2000;
let draws: number[] = [];

async function load(opts: { loop?: boolean }) {
  const t0 = performance.now();
  const { createEntrance } = await import("./entrance");
  const handle = createEntrance(host, {
    width: innerWidth,
    height: innerHeight,
    loop: opts.loop,
    onDraw: (now) => {
      draws.push(now);
    },
    onEnd: () => {
      if (current === handle) current = null;
    },
  });
  const readyMs = performance.now() - t0;
  return { handle, readyMs };
}

const api = {
  decide,
  async enter(opts: { loop?: boolean } = {}) {
    const d = decide();
    if (d.mode === "css") {
      await playCss(host);
      return { mode: "css", reason: d.reason };
    }
    const { handle, readyMs } = await load(opts);
    if (readyMs > READY_MS) {
      handle.end();
      await playCss(host);
      return { mode: "css", reason: "not-ready", readyMs };
    }
    current = handle;
    handle.play();
    return {
      mode: "webgl",
      readyMs,
      triangles: handle.triangles,
      drawCalls: handle.drawCalls,
      pixels: handle.pixels,
    };
  },
  async still(t: number) {
    const { handle } = current ? { handle: current } : await load({});
    current = handle;
    handle.renderAt(t);
    return {
      triangles: handle.triangles,
      drawCalls: handle.drawCalls,
      pixels: handle.pixels,
    };
  },
  end() {
    current?.end();
  },
  /** Intervals (ms) between drawn frames since the last call; measurement only. */
  takeDrawIntervals() {
    const d = draws.slice(1).map((t, i) => t - draws[i]);
    draws = [];
    return d;
  },
  counters() {
    return {
      contexts: liveContexts.size,
      listeners: netListeners,
      canvases: document.querySelectorAll("canvas").length,
      threeLoaded: performance
        .getEntriesByType("resource")
        .some((r) => /\/assets\/entrance-[^/]+\.js$/.test(r.name)),
    };
  },
};
(window as unknown as { __spike: typeof api }).__spike = api;
document.documentElement.dataset.ready = "";
