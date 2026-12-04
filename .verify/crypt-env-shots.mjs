// Clockwork Crypt environment: stills of each restoration state and a small perf/budget readout.
// node .verify/crypt-env-shots.mjs   (after building .verify/crypt-env-harness)
// Writes .verify/crypt-stills/environment/*.png and report.json. Node built-ins only.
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
const DIST = join(ROOT, ".verify", "crypt-env-harness", "dist");
const OUT = join(ROOT, ".verify", "crypt-stills", "environment");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(OUT, { recursive: true });
const log = (...a) => console.log(...a);

const STATES = [
  { name: "level0", q: "level=0" },
  { name: "repair-done", q: "level=1&done=repair-the-gears" },
  { name: "bridge-done", q: "level=1&done=number-bridge" },
  { name: "balance-done", q: "level=1&done=balancing-machine" },
  { name: "level2", q: "level=2&done=repair-the-gears,number-bridge" },
  {
    name: "level3",
    q: "level=3&done=repair-the-gears,number-bridge,balancing-machine",
  },
  {
    name: "level3-still",
    q: "level=3&done=repair-the-gears,number-bridge,balancing-machine&still=1",
  },
  { name: "curiosity-plaque", q: "level=0&poke=number-plaque:4&still=1" },
];

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
};
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  try {
    const body = readFileSync(join(DIST, path === "/" ? "index.html" : path));
    res.writeHead(200, {
      "content-type": TYPES[extname(path)] ?? "application/octet-stream",
    });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(4183, "127.0.0.1", r));

const profile = join(ROOT, ".verify", "edge-a8-env");
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    "--remote-debugging-port=9346",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);
let ws;
const finish = (code) => {
  try {
    ws?.close();
  } catch {
    /* closed */
  }
  spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], {
    stdio: "ignore",
  });
  server.close();
  setTimeout(() => {
    rmSync(profile, { recursive: true, force: true });
    process.exit(code);
  }, 1500);
};
setTimeout(() => {
  log("WATCHDOG");
  finish(3);
}, 5 * 60_000).unref();

try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (
        await (await fetch("http://127.0.0.1:9346/json/list")).json()
      ).find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
  if (!url) throw new Error("no DevTools URL");
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let seq = 0;
  const pending = new Map();
  const pageErrors = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    } else if (m.method === "Runtime.exceptionThrown")
      pageErrors.push(
        m.params.exceptionDetails?.exception?.description ??
          m.params.exceptionDetails?.text,
      );
    else if (
      m.method === "Runtime.consoleAPICalled" &&
      m.params.type === "error"
    )
      pageErrors.push(
        m.params.args.map((a) => a.value ?? a.description).join(" "),
      );
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const id = ++seq;
      pending.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) =>
    (
      await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      })
    ).result?.result?.value;
  await send("Runtime.enable");
  const open = async (q, w, h, throttle = 1) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Emulation.setCPUThrottlingRate", { rate: throttle });
    await send("Page.navigate", { url: `http://127.0.0.1:4183/?${q}` });
    for (let i = 0; i < 100; i++) {
      if (
        await ev(
          `(() => { const imgs = [...document.querySelectorAll('[data-crypt-env] img')]; return imgs.length > 20 && imgs.every((i) => i.complete && i.naturalWidth > 0) })()`,
        )
      )
        return;
      await sleep(100);
    }
    const state = await ev(
      `JSON.stringify({ env: !!document.querySelector('[data-crypt-env]'), imgs: [...document.querySelectorAll('img')].map((i) => [i.complete, i.naturalWidth, (i.getAttribute('src') || '').slice(0, 60)]).filter((x) => !x[0] || !x[1]).slice(0, 8), total: document.querySelectorAll('img').length, body: document.body.innerHTML.slice(0, 300) })`,
    );
    throw new Error(
      `state ${q} did not load: ${state} errors: ${pageErrors.join(" | ").slice(0, 1500)}`,
    );
  };
  const report = { states: [], budget: null, perf: null };
  for (const [w, h] of [
    [1366, 768],
    [1920, 1080],
  ]) {
    for (const s of STATES) {
      await open(s.q, w, h);
      await sleep(600);
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const file = `${s.name}-${w}x${h}.png`;
      writeFileSync(join(OUT, file), Buffer.from(shot.result.data, "base64"));
      const info = await ev(`({
        running: document.getAnimations().filter((a) => a.playState === 'running').length,
        imgs: document.querySelectorAll('[data-crypt-env] img').length,
        renderedMP: +([...document.querySelectorAll('[data-crypt-env] img')].reduce((s, i) => { const r = i.getBoundingClientRect(); const vw = Math.min(r.right, innerWidth) - Math.max(r.left, 0); const vh = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return s + Math.max(0, r.width) * Math.max(0, r.height) }, 0) * 4 / 1048576).toFixed(1),
      })`);
      report.states.push({ file, ...info });
      log(file, JSON.stringify(info));
    }
  }
  // Frames at level 3, full detail, 4× CPU throttle, 1366×768.
  await open(STATES[5].q, 1366, 768, 4);
  await sleep(1500);
  const d = await ev(
    `new Promise((done) => { const d = []; let last = performance.now(); const end = last + 8000; const tick = (t) => { d.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); else done(d) }; requestAnimationFrame(tick) })`,
  );
  const sorted = [...d].sort((a, b) => a - b);
  const q = (p) =>
    sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  report.perf = {
    mode: "level3-full-1366x768-cpu4x",
    frames: d.length,
    fps: +(d.length / 8).toFixed(1),
    medianMs: +q(0.5).toFixed(2),
    p95Ms: +q(0.95).toFixed(2),
    worstMs: +sorted.at(-1).toFixed(1),
  };
  log("perf", JSON.stringify(report.perf));
  // Transfer: the environment's art, gzip, from the harness build.
  const assets = readdirSync(join(DIST, "assets"));
  const svg = assets.filter((f) => f.endsWith(".svg"));
  const js = assets.filter((f) => f.endsWith(".js"));
  const gz = (f) => gzipSync(readFileSync(join(DIST, "assets", f))).length;
  const inlined = js.reduce(
    (s, f) =>
      s +
      (
        readFileSync(join(DIST, "assets", f), "utf8").match(
          /data:image\/svg\+xml/g,
        ) ?? []
      ).length,
    0,
  );
  report.budget = {
    svgFiles: svg.length,
    svgGzipKB: +(svg.reduce((s, f) => s + gz(f), 0) / 1024).toFixed(1),
    svgRawKB: +(
      svg.reduce(
        (s, f) => s + readFileSync(join(DIST, "assets", f)).length,
        0,
      ) / 1024
    ).toFixed(1),
    inlinedSprites: inlined,
  };
  log("budget", JSON.stringify(report.budget));
  writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 1));
  finish(0);
} catch (err) {
  log("ERROR", String(err?.stack ?? err));
  finish(1);
}
