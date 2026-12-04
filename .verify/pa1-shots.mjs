// Spec 04 PA1 review: stills of "The Living Brushes" from the app build, at 1366×768.
// node .verify/pa1-shots.mjs   (after `npm run build`)
// Serves dist/ with an SPA fallback and opens /realm/peculiar-atelier in headless Edge with no
// saved progress, once per still, so each still is taken at a measured time after the entrance
// mounts. Also records frame times over one full run, the veil's opacity at each still (the
// kingdom must stay hidden until 5.2 s), a repeat-entry still and a Still-scene check.
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, ".verify", "atelier-shots", "pa1");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const W = 1366;
const H = 768;
mkdirSync(OUT, { recursive: true });

const SHOTS = [
  ["01-void-first-twitch", 400],
  ["02-brushes-arrive", 1500],
  ["03-bump-and-scatter", 2450],
  ["04-first-splashes", 3150],
  ["05-doorway-forming", 3800],
  ["06-doorway-glow-shiver", 4600],
  ["07-doorway-opens", 5450],
  ["08-camera-travels", 5950],
  ["09-kingdom-after", 7200],
];

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".webp": "image/webp",
};
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(DIST, path);
  const target =
    existsSync(file) && extname(path) ? file : join(DIST, "index.html");
  try {
    res.writeHead(200, {
      "content-type": TYPES[extname(target)] ?? "application/octet-stream",
    });
    res.end(readFileSync(target));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(4187, "127.0.0.1", r));

const profile = join(ROOT, ".verify", "edge-pa1");
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    "--remote-debugging-port=9351",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--autoplay-policy=no-user-gesture-required",
    "--screen-info={0,0 3840x2160}",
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
  console.log("WATCHDOG");
  finish(3);
}, 5 * 60_000).unref();

try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (
        await (await fetch("http://127.0.0.1:9351/json/list")).json()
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
  const errors = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    } else if (m.method === "Runtime.exceptionThrown")
      errors.push(
        m.params.exceptionDetails?.exception?.description ??
          m.params.exceptionDetails?.text,
      );
    else if (
      m.method === "Runtime.consoleAPICalled" &&
      m.params.type === "error"
    )
      errors.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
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
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });

  // Started on every new document: notes when the entrance mounts and records frame times.
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      window.__pa1 = { t0: null, firstFrame: null, frames: [], veil: [] };
      // The moment the entrance is inserted (its timers and sounds start from mount).
      new MutationObserver(() => {
        if (window.__pa1.t0 === null && document.querySelector('[data-atelier-entry]')) window.__pa1.t0 = performance.now();
      }).observe(document, { childList: true, subtree: true });
      const watch = () => {
        const now = performance.now();
        if (window.__pa1.t0 !== null && window.__pa1.firstFrame === null) window.__pa1.firstFrame = now - window.__pa1.t0;
        if (window.__pa1.t0 !== null && now - window.__pa1.t0 < 6600) {
          window.__pa1.frames.push(now);
          const veil = document.querySelector('[data-atelier-veil]');
          if (veil) window.__pa1.veil.push([Math.round(now - window.__pa1.t0), +getComputedStyle(veil).opacity]);
        }
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    })()`,
  });

  const fresh = async (seen) => {
    await send("Page.navigate", { url: "http://127.0.0.1:4187/no-such-page" });
    await sleep(600);
    await ev(`localStorage.clear()`);
    if (seen)
      await ev(
        `localStorage.setItem('nevermore-progress', JSON.stringify({ state: { entranceSeen: { 'peculiar-atelier': true } }, version: 0 }))`,
      );
    await send("Page.navigate", {
      url: "http://127.0.0.1:4187/realm/peculiar-atelier",
    });
    for (let i = 0; i < 400; i++) {
      if (await ev(`window.__pa1 && window.__pa1.t0 !== null`)) return true;
      await sleep(10);
    }
    return false;
  };
  const elapsed = () => ev(`performance.now() - window.__pa1.t0`);
  const capture = async (name) => {
    const shot = await send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: W, height: H, scale: 1 },
    });
    writeFileSync(
      join(OUT, `${name}.png`),
      Buffer.from(shot.result.data, "base64"),
    );
  };

  const results = [];
  for (const [name, at] of SHOTS) {
    if (!(await fresh(false))) throw new Error("the entrance did not mount");
    let now = await elapsed();
    if (at - now > 60) await sleep(at - now - 40);
    while ((now = await elapsed()) < at) await sleep(5);
    const before = await elapsed();
    await capture(name);
    const info = await ev(`JSON.stringify({
      entry: document.querySelector('[data-atelier-entry]')?.getAttribute('data-atelier-entry') ?? null,
      veil: (() => { const v = document.querySelector('[data-atelier-veil]'); return v ? +getComputedStyle(v).opacity : null })(),
      caption: document.querySelector('[data-atelier-caption]')?.textContent ?? null,
      brushes: document.querySelectorAll('[data-atelier-brush]').length,
      skip: (() => { const b = document.querySelector('[data-atelier-skip]'); if (!b) return null; const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] })(),
    })`);
    results.push({
      name,
      targetMs: at,
      capturedAtMs: Math.round(before),
      ...JSON.parse(info),
    });
  }

  // One full run for frame times and the veil's opacity over time.
  await fresh(false);
  await sleep(7000);
  const run = JSON.parse(await ev(`JSON.stringify(window.__pa1)`));
  const deltas = run.frames
    .slice(1)
    .map((t, i) => t - run.frames[i])
    .sort((a, b) => a - b);
  const pct = (p) =>
    deltas[Math.min(deltas.length - 1, Math.floor(p * deltas.length))];
  const veilBeforeOpen = run.veil.filter(([t]) => t < 5200).map(([, o]) => o);
  const frames = {
    frames: deltas.length,
    firstFrameAfterMountMs: Math.round(run.firstFrame),
    medianFps: +(1000 / pct(0.5)).toFixed(1),
    slowest5pctFps: +(1000 / pct(0.95)).toFixed(1),
    veilSamplesBefore5200: veilBeforeOpen.length,
    veilMinBefore5200: veilBeforeOpen.length
      ? Math.min(...veilBeforeOpen)
      : null,
  };

  // A repeat entry, mid-transition, and the Still-scene path.
  await fresh(true);
  let now = await elapsed();
  while ((now = await elapsed()) < 700) await sleep(5);
  await capture("10-repeat-invention-activates");
  const repeat = await ev(
    `document.querySelector('[data-atelier-entry]')?.getAttribute('data-atelier-entry') ?? null`,
  );
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await fresh(false);
  const still = await ev(
    `document.querySelector('[data-atelier-entry]')?.getAttribute('data-atelier-entry') ?? null`,
  );
  await sleep(900);
  const stillGone = await ev(
    `document.querySelector('[data-atelier-entry]') === null`,
  );

  const report = { results, frames, repeat, still, stillGone, errors };
  writeFileSync(
    join(OUT, "pa1-shots.json"),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(JSON.stringify(report, null, 2));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
