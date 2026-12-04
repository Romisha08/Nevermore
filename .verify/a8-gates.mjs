// Spec 04 task 4.0: measure the Three.js gates on the throw-away spike (design 5.3.4).
// Prerequisite: .verify/a8-spike.cmd (builds .verify/a8-spike/dist).
// node .verify/a8-gates.mjs   -> .verify/a8-gates.json, stills in .verify/crypt-stills/entrance-spike/
// Node built-ins only. Serves the built spike itself; starts and stops its own headless Edge.
import { spawn, spawnSync } from "node:child_process";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { gzipSync } from "node:zlib";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, ".verify", "a8-spike", "dist");
const STILLS = join(ROOT, ".verify", "crypt-stills", "entrance-spike");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const HTTP_PORT = 4181;
mkdirSync(STILLS, { recursive: true });
const out = {
  bundle: null,
  perf: [],
  release: null,
  fallback: [],
  stills: [],
  renderer: null,
  browser: null,
};
const log = (...a) => console.log(...a);

// --- 1. Bundle gate: sizes and forbidden strings --------------------------------------------
{
  const files = readdirSync(join(DIST, "assets")).filter((f) =>
    f.endsWith(".js"),
  );
  const chunks = files.map((f) => {
    const src = readFileSync(join(DIST, "assets", f));
    const text = src.toString("utf8");
    return {
      file: f,
      rawKB: +(src.length / 1000).toFixed(2),
      gzipKB: +(gzipSync(src, { level: 9 }).length / 1000).toFixed(2),
      hasThree: /WebGLRenderer|THREE\.WebGLRenderer|__THREE__/.test(text),
      forbidden: ["rapier", "fflate", "meshopt", "@tweenjs", "TWEEN."].filter(
        (s) => text.includes(s),
      ),
    };
  });
  out.bundle = { chunks };
  log("bundle", JSON.stringify(chunks));
}

// --- static server -----------------------------------------------------------------------
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
};
let delayEntranceMs = 0;
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(DIST, path === "/" ? "index.html" : path);
  if (!file.startsWith(DIST)) return res.writeHead(403).end();
  try {
    const body = readFileSync(file);
    if (delayEntranceMs && /entrance-/.test(path)) await sleep(delayEntranceMs);
    res.writeHead(200, {
      "content-type": TYPES[extname(file)] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(HTTP_PORT, "127.0.0.1", r));
const URL0 = `http://127.0.0.1:${HTTP_PORT}/`;

// --- Edge over CDP ------------------------------------------------------------------------
const procs = [];
// proc.kill() leaves Edge's browser process alive on Windows; end the whole tree we started.
const killTree = (p) => {
  try {
    spawnSync("taskkill", ["/PID", String(p.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  } catch {
    p.kill();
  }
};
async function launch(name, port, flags = []) {
  const profile = join(ROOT, ".verify", `edge-a8-${name}`);
  const proc = spawn(
    EDGE,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--hide-scrollbars",
      ...flags,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  procs.push(proc);
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (
        await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
      ).find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
  log(`launch ${name}: ${url ? "devtools up" : "NO DEVTOOLS URL"}`);
  if (!url) throw new Error(`Edge (${name}) gave no DevTools URL`);
  const ws = new WebSocket(url);
  await Promise.race([
    new Promise((r) => ws.addEventListener("open", r, { once: true })),
    sleep(10_000).then(() => {
      throw new Error(`DevTools socket (${name}) did not open`);
    }),
  ]);
  let seq = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const id = ++seq;
      pending.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.result?.exceptionDetails)
      throw new Error(
        `${expression}: ${JSON.stringify(r.result.exceptionDetails).slice(0, 400)}`,
      );
    return r.result?.result?.value;
  };
  const open = async (
    query = "",
    { w = 1366, h = 768, reduced = false, throttle = 1 } = {},
  ) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Emulation.setEmulatedMedia", {
      features: [
        {
          name: "prefers-reduced-motion",
          value: reduced ? "reduce" : "no-preference",
        },
      ],
    });
    await send("Emulation.setCPUThrottlingRate", { rate: throttle });
    await send("Page.navigate", { url: "about:blank" });
    await sleep(200);
    await send("Page.navigate", { url: URL0 + query });
    for (let i = 0; i < 100; i++) {
      if (
        await ev(
          "document.documentElement.dataset.ready !== undefined && !!window.__spike",
        ).catch(() => false)
      )
        return;
      await sleep(100);
    }
    throw new Error("spike page did not load");
  };
  const close = async () => {
    ws.close();
    killTree(proc);
    await sleep(1500);
    rmSync(profile, { recursive: true, force: true });
  };
  await send("Page.enable");
  return { send, ev, open, close };
}

const FRAMES = (ms) =>
  `new Promise((done) => { const d = []; let last = performance.now(); const end = last + ${ms}; const tick = (t) => { d.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); else done(d) }; requestAnimationFrame(tick) })`;
const stats = (d) => {
  if (!Array.isArray(d) || d.length === 0) return { frames: 0, raw: d ?? null };
  const s = [...d].sort((a, b) => a - b);
  const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return {
    frames: d.length,
    medianFps: +(1000 / q(0.5)).toFixed(1),
    p5Fps: +(1000 / q(0.95)).toFixed(1),
    worstMs: +s.at(-1).toFixed(1),
  };
};

async function fallbackCase(edge, name, query, opts = {}) {
  await edge.open(query, opts);
  const decision = await edge.ev("window.__spike.decide()");
  const during = edge.ev("window.__spike.enter()");
  await sleep(300);
  const mid = await edge.ev(
    `({ css: !!document.querySelector('[data-css-fallback]'), canvas: !!document.querySelector('[data-entrance-canvas]') })`,
  );
  const result = await during;
  const end = await edge.ev("window.__spike.counters()");
  out.fallback.push({
    case: name,
    decision,
    result,
    cssShown: mid.css,
    entranceCanvasShown: mid.canvas,
    ...end,
  });
  log("fallback", JSON.stringify(out.fallback.at(-1)));
}

const ONLY_FLAGS = process.argv.includes("--only-flags");
setTimeout(() => {
  log("WATCHDOG: gave up after 8 minutes");
  for (const p of procs) killTree(p);
  writeFileSync(
    join(ROOT, ".verify", ONLY_FLAGS ? "a8-gates-flags.json" : "a8-gates.json"),
    JSON.stringify(out, null, 1),
  );
  process.exit(3);
}, 8 * 60_000).unref();

try {
  if (!ONLY_FLAGS) {
    const e = await launch("main", 9341);
    out.browser = (await e.send("Browser.getVersion")).result?.product;
    await e.open();
    out.renderer = await e.ev(
      `(() => { const gl = document.createElement('canvas').getContext('webgl2'); const i = gl.getExtension('WEBGL_debug_renderer_info'); const r = gl.getParameter(i.UNMASKED_RENDERER_WEBGL); gl.getExtension('WEBGL_lose_context').loseContext(); return r })()`,
    );
    log("browser", out.browser, "|", out.renderer);

    // --- Stills (gate spike only; not the 4.5b watch) ---
    for (const [w, h] of [
      [1366, 768],
      [1920, 1080],
    ]) {
      await e.open("", { w, h });
      for (const t of [0.8, 2.2, 3.9, 5.4, 6.0]) {
        const info = await e.ev(`window.__spike.still(${t})`);
        await sleep(250);
        const shot = await e.send("Page.captureScreenshot", { format: "png" });
        const file = `spike-t${String(t).replace(".", "_")}s-${w}x${h}.png`;
        writeFileSync(
          join(STILLS, file),
          Buffer.from(shot.result.data, "base64"),
        );
        out.stills.push({ file, t, ...info });
      }
      await e.ev("window.__spike.end()");
    }
    log("stills", out.stills.length);

    // --- 4. Perf gate: playing (looped) for 10 s ---
    for (const mode of [
      { name: "1366x768-cpu4x", w: 1366, h: 768, throttle: 4 },
      { name: "1920x1080-cpu4x", w: 1920, h: 1080, throttle: 4 },
      { name: "1366x768-cpu1x", w: 1366, h: 768, throttle: 1 },
    ]) {
      await e.open("", mode);
      const entered = await e.ev("window.__spike.enter({ loop: true })");
      await sleep(1000);
      await e.ev("window.__spike.takeDrawIntervals()");
      const mainThread = stats(await e.ev(FRAMES(10_000)));
      const drawn = stats(await e.ev("window.__spike.takeDrawIntervals()"));
      const counters = await e.ev("window.__spike.counters()");
      await e.ev("window.__spike.end()");
      out.perf.push({
        mode: mode.name,
        entered,
        drawnFrames: drawn,
        rafFrames: mainThread,
        contextsWhilePlaying: counters.contexts,
      });
      log("perf", JSON.stringify(out.perf.at(-1)));
    }

    // --- 5. Release gate: 10 mount, play and end cycles ---
    {
      await e.open("", { w: 1366, h: 768 });
      await e.send("HeapProfiler.enable");
      const heap = async () => {
        await e.send("HeapProfiler.collectGarbage");
        await sleep(400);
        await e.send("HeapProfiler.collectGarbage");
        return (await e.send("Runtime.getHeapUsage")).result.usedSize;
      };
      const before = {
        ...(await e.ev("window.__spike.counters()")),
        heap: await heap(),
      };
      const cycles = [];
      let maxContexts = 0;
      let afterFirst = null;
      for (let i = 0; i < 10; i++) {
        const r = await e.ev("window.__spike.enter()");
        await sleep(1500);
        const playing = await e.ev("window.__spike.counters()");
        maxContexts = Math.max(maxContexts, playing.contexts);
        await e.ev("window.__spike.end()");
        await sleep(400);
        const ended = await e.ev("window.__spike.counters()");
        cycles.push({
          mode: r.mode,
          playing: playing.contexts,
          afterEnd: ended.contexts,
          listeners: ended.listeners,
          canvases: ended.canvases,
        });
        if (i === 0) afterFirst = await heap();
      }
      const after = {
        ...(await e.ev("window.__spike.counters()")),
        heap: await heap(),
      };
      // A natural end (7 s, not looped) must release too.
      await e.ev("window.__spike.enter()");
      await sleep(8000);
      const natural = await e.ev("window.__spike.counters()");
      out.release = {
        before: { ...before, heapMB: +(before.heap / 1048576).toFixed(2) },
        after: { ...after, heapMB: +(after.heap / 1048576).toFixed(2) },
        heapGrowthMB: +((after.heap - before.heap) / 1048576).toFixed(2),
        heapGrowthAfterWarmupMB: +((after.heap - afterFirst) / 1048576).toFixed(
          2,
        ),
        maxContextsDuringCycles: maxContexts,
        cycles,
        naturalEnd: natural,
      };
      log("release", JSON.stringify(out.release));
    }

    // --- CSS fallback checks (three must never load) ---
    await fallbackCase(e, "reduced-motion", "", { reduced: true });
    await fallbackCase(e, "still", "?still");
    await fallbackCase(e, "lite", "?lite");
    await e.send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        "Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true }) })",
    });
    await fallbackCase(e, "save-data", "");
    await e.close();

    // Not ready within 2 s: the entrance chunk is delayed by 2.5 s; the canvas must be released.
    {
      const s = await launch("slow", 9342);
      delayEntranceMs = 2500;
      await s.open();
      const r = await s.ev("window.__spike.enter()");
      const c = await s.ev("window.__spike.counters()");
      delayEntranceMs = 0;
      out.fallback.push({ case: "not-ready-2s", result: r, ...c });
      log("fallback", JSON.stringify(out.fallback.at(-1)));
      await s.close();
    }
  } // end of !ONLY_FLAGS
  // No WebGL at all.
  {
    const n = await launch("nogl", 9343, [
      "--disable-webgl",
      "--disable-3d-apis",
    ]);
    await fallbackCase(n, "no-webgl2", "");
    await n.close();
  }
  // Software renderer (SwiftShader).
  {
    const sw = await launch("sw", 9344, [
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ]);
    const timeout = sleep(45_000).then(() => {
      throw new Error("software-renderer case timed out");
    });
    try {
      await Promise.race([fallbackCase(sw, "software-renderer", ""), timeout]);
    } catch (err) {
      out.fallback.push({ case: "software-renderer", error: String(err) });
      log("fallback", JSON.stringify(out.fallback.at(-1)));
    }
    await sw.close();
  }
} catch (err) {
  out.error = String(err?.stack ?? err);
  log("ERROR", out.error);
  for (const p of procs) killTree(p);
} finally {
  server.close();
  writeFileSync(
    join(ROOT, ".verify", ONLY_FLAGS ? "a8-gates-flags.json" : "a8-gates.json"),
    JSON.stringify(out, null, 1),
  );
}
// The software-renderer timeout may still be pending.
process.exit(0);
