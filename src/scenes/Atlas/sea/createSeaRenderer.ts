import { SEA_MOON, SEA_PALETTE, toRgb } from "./seaPalette";
import type { SeaColour } from "./seaPalette";
import { SEA_VERTEX, seaFragment } from "./seaShader";

// ═══════════════════════════════════════════════════════════════════════════
// The WebGL sea (design §1.3.1, design-system "WebGL Ambience"). Decoration
// only: no input, nothing depends on it. Any problem returns a failure reason
// and the CSS sea, which is always mounted underneath, simply stays.
// ═══════════════════════════════════════════════════════════════════════════

/** A draw every 41.7 ms: about 24 fps. */
export const FRAME_MS = 1000 / 24;
/** The canvas never has more than this many pixels (design rule 4). */
export const MAX_PIXELS = 1_000_000;
/** The still frame drawn under reduced motion. */
export const STILL_TIME = 40;

export type SeaFailure = "no-webgl" | "software" | "compile" | "link" | "busy";

export interface SeaRenderer {
  start: () => void;
  stop: () => void;
  renderOnce: () => void;
  /** Camera in CSS px of the canvas: where world (0, 0) lands, and px per world unit. */
  setCamera: (x: number, y: number, scale: number) => void;
  resize: (cssWidth: number, cssHeight: number) => void;
  /** Called once if the context is lost. The sea is not restored in this session. */
  onLost: (callback: () => void) => void;
  /** Called once, after the first frame is on screen (the canvas then fades in). */
  onFirstFrame: (callback: () => void) => void;
  dispose: () => void;
}

export type SeaResult =
  | { ok: true; renderer: SeaRenderer }
  | { ok: false; reason: SeaFailure };

export interface SeaOptions {
  /** Injected by tests. */
  requestFrame?: (cb: (now: number) => void) => number;
  cancelFrame?: (id: number) => void;
  doc?: Document;
}

/** Render-resolution scale for a CSS size: half size, capped at 1 million pixels, never below 0.25. */
export function canvasScale(cssWidth: number, cssHeight: number): number {
  const pixels = cssWidth * cssHeight;
  if (pixels <= 0) return 0.5;
  return Math.max(0.25, Math.min(0.5, Math.sqrt(MAX_PIXELS / pixels)));
}

/** Only one WebGL context may exist at a time (design-system rule 6). */
let activeContexts = 0;

/** For tests only. */
export function activeSeaContexts(): number {
  return activeContexts;
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

const COLOUR_UNIFORMS: Record<SeaColour, string> = {
  deep: "uDeep",
  mid: "uMid",
  purple: "uPurple",
  purpleLight: "uPurpleLight",
  mistLight: "uMistLight",
};

function compile(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS) !== true) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function release(gl: WebGLRenderingContext): void {
  gl.getExtension("WEBGL_lose_context")?.loseContext();
}

export function createSeaRenderer(
  canvas: HTMLCanvasElement,
  options: SeaOptions = {},
): SeaResult {
  if (activeContexts > 0) return { ok: false, reason: "busy" };
  const requestFrame =
    options.requestFrame ?? ((cb) => window.requestAnimationFrame(cb));
  const cancelFrame =
    options.cancelFrame ??
    ((id) => {
      window.cancelAnimationFrame(id);
    });
  const doc = options.doc ?? document;

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    // Browsers then refuse software rendering, so a slow CPU-drawn sea is never used.
    failIfMajorPerformanceCaveat: true,
    preserveDrawingBuffer: false,
  });
  if (!gl) return { ok: false, reason: "no-webgl" };

  const info = gl.getExtension("WEBGL_debug_renderer_info");
  if (info) {
    const name: unknown = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
    if (typeof name === "string" && SOFTWARE.test(name)) {
      release(gl);
      return { ok: false, reason: "software" };
    }
  }

  const high = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  const precision = high && high.precision > 0 ? "highp" : "mediump";
  const vs = compile(gl, gl.VERTEX_SHADER, SEA_VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, seaFragment(precision));
  if (!vs || !fs) {
    console.warn("Atlas sea: shader did not compile, using the CSS sea");
    release(gl);
    return { ok: false, reason: "compile" };
  }
  // WebGL 1 types say createProgram always returns a program; a lost context fails at link instead.
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {
    console.warn("Atlas sea: shader did not link, using the CSS sea");
    release(gl);
    return { ok: false, reason: "link" };
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uTime = u("uTime");
  const uResolution = u("uResolution");
  const uOffset = u("uCameraOffset");
  const uScale = u("uCameraScale");
  gl.uniform2f(u("uMoon"), SEA_MOON.x, SEA_MOON.y);
  for (const key of Object.keys(COLOUR_UNIFORMS) as SeaColour[]) {
    const [r, g, b] = toRgb(SEA_PALETTE[key]);
    gl.uniform3f(u(COLOUR_UNIFORMS[key]), r, g, b);
  }

  activeContexts++;
  let disposed = false;
  let lost = false;
  let running = false;
  let frame: number | null = null;
  let lastDraw = -Infinity;
  let startedAt: number | null = null;
  let ratio = 0.5;
  let camera = { x: 0, y: 0, s: 1 };
  let lostCallback: (() => void) | null = null;
  let firstFrameCallback: (() => void) | null = null;
  let drewFirst = false;

  const hasSize = () => canvas.width > 0 && canvas.height > 0;

  const draw = (seconds: number) => {
    if (disposed || lost || !hasSize()) return;
    gl.uniform1f(uTime, seconds);
    gl.uniform2f(uResolution, canvas.width, canvas.height);
    // The shader works in canvas pixels; camera values arrive in CSS px.
    gl.uniform2f(uOffset, camera.x * ratio, camera.y * ratio);
    gl.uniform1f(uScale, camera.s * ratio);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!drewFirst) {
      drewFirst = true;
      firstFrameCallback?.();
    }
  };

  const tick = (now: number) => {
    frame = null;
    if (!running || disposed || lost) return;
    startedAt ??= now;
    if (now - lastDraw >= FRAME_MS) {
      lastDraw = now;
      draw((now - startedAt) / 1000);
    }
    frame = requestFrame(tick);
  };

  const schedule = () => {
    if (frame === null && running && !doc.hidden) frame = requestFrame(tick);
  };
  const unschedule = () => {
    if (frame !== null) cancelFrame(frame);
    frame = null;
  };

  const onVisibility = () => {
    if (doc.hidden) unschedule();
    else schedule();
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
    if (lost || disposed) return;
    lost = true;
    unschedule();
    lostCallback?.();
  };
  doc.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);

  const renderer: SeaRenderer = {
    start: () => {
      running = true;
      schedule();
    },
    stop: () => {
      running = false;
      unschedule();
    },
    renderOnce: () => {
      draw(STILL_TIME);
    },
    setCamera: (x, y, scale) => {
      // Stored only; the next scheduled draw uses it (no extra draws).
      camera = { x, y, s: scale };
    },
    resize: (cssWidth, cssHeight) => {
      ratio = canvasScale(cssWidth, cssHeight);
      // Floor, so rounding can never push the canvas past the pixel cap.
      canvas.width = Math.max(0, Math.floor(cssWidth * ratio));
      canvas.height = Math.max(0, Math.floor(cssHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      lastDraw = -Infinity;
    },
    onLost: (callback) => {
      lostCallback = callback;
    },
    onFirstFrame: (callback) => {
      firstFrameCallback = callback;
      if (drewFirst) callback();
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      running = false;
      unschedule();
      doc.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (!lost) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        release(gl);
      }
      activeContexts--;
    },
  };
  return { ok: true, renderer };
}
