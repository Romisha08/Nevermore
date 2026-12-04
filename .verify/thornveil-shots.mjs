// Thornveil review: timed frames of the first-entry gate cinematic revealing the real garden, and
// the settled kingdom, at 1366×768 from the app build. Same method as crypt-hub-shot.mjs.
// node .verify/thornveil-shots.mjs   (after `npm run build`)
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
const OUT = join(ROOT, ".verify", "thornveil-shots");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const W = 1366;
const H = 768;
mkdirSync(OUT, { recursive: true });

// Frames of the first entry, in seconds after the entrance mounts (entranceTimeline.ts BEATS).
const FRAMES = [
  ["01-initial-distant-gate", 0.8],
  ["02-approaching-gate", 2.1],
  ["03-blooming-flower", 4.6],
  ["04-gate-open-garden-behind", 7.5],
  ["05-travel-through-gate", 8.8],
];

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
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

const profile = join(ROOT, ".verify", "edge-thornveil");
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
}, 3 * 60_000).unref();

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
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result
      ?.result?.value;
  const shoot = async (name) => {
    const shot = await send("Page.captureScreenshot", {
      format: "png",
      clip: { x: 0, y: 0, width: W, height: H, scale: 1 },
    });
    const file = join(OUT, `${name}-${String(W)}x${String(H)}.png`);
    writeFileSync(file, Buffer.from(shot.result.data, "base64"));
    return file;
  };
  const state = () =>
    ev(`JSON.stringify({
      pageS: window.__tvT0 ? +((performance.now() - window.__tvT0) / 1000).toFixed(2) : null,
      approach: document.querySelector('[data-thornveil-approach]') ? getComputedStyle(document.querySelector('[data-thornveil-approach]')).transform : null,
      panel: document.querySelector('[data-thornveil-panel="left"]') ? getComputedStyle(document.querySelector('[data-thornveil-panel="left"]')).transform : null,
      petal: document.querySelector('[data-thornveil-petal]') ? +getComputedStyle(document.querySelector('[data-thornveil-petal]')).opacity : null,
      mounts: window.__tvMounts ?? null,
      entry: document.querySelector('[data-thornveil-entry]')?.getAttribute('data-thornveil-entry') ?? null,
      veil: document.querySelector('[data-thornveil-veil]') ? +getComputedStyle(document.querySelector('[data-thornveil-veil]')).opacity : null,
      env: !!document.querySelector('[data-thornveil-env]'),
      kingdomBackdrop: !!document.querySelector('[data-thornveil-kingdom]'),
      placeholder: !!document.querySelector('[data-realm-placeholder]'),
    })`);

  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });

  // Record, inside the page, when the entrance first mounts and how many times it mounts.
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `new MutationObserver(() => {
      const el = document.querySelector('[data-thornveil-entry]');
      if (el && el !== window.__tvEl) { window.__tvEl = el; window.__tvMounts = (window.__tvMounts ?? 0) + 1; window.__tvT0 ??= performance.now(); }
    }).observe(document, { childList: true, subtree: true });`,
  });
  // Warm-up: the first capture of a page costs about 2.7 s in headless Edge (rendering set-up), which
  // made early frames late. Load the realm once, capture and discard a frame, then clear the saved
  // progress so the next load is a real first visit again.
  await send("Page.navigate", {
    url: "http://127.0.0.1:4187/realm/thornveil-conservatory",
  });
  await sleep(2500);
  await send("Page.captureScreenshot", {
    format: "png",
    clip: { x: 0, y: 0, width: W, height: H, scale: 1 },
  });
  await ev(`localStorage.clear(), true`);
  // A first visit with no saved progress: the full cinematic plays.
  await send("Page.navigate", {
    url: "http://127.0.0.1:4187/realm/thornveil-conservatory",
  });
  let t0 = 0;
  for (let i = 0; i < 400 && !t0; i++) {
    if (await ev(`!!document.querySelector('[data-thornveil-entry]')`))
      t0 = Date.now();
    else await sleep(20);
  }
  if (!t0) throw new Error("the entrance never mounted");
  const log = [];
  for (const [name, at] of FRAMES) {
    const wait = t0 + at * 1000 - Date.now();
    if (wait > 0) await sleep(wait);
    const before = JSON.parse(await state());
    const took = (Date.now() - t0) / 1000;
    const file = await shoot(name);
    log.push({
      name,
      plannedS: at,
      takenS: +took.toFixed(2),
      captureEndS: +((Date.now() - t0) / 1000).toFixed(2),
      file,
      ...before,
    });
  }
  // The entrance ends at about 9.9 s; then the shell's camera settles (1.6 s).
  for (
    let i = 0;
    i < 100 &&
    (await ev(`!!document.querySelector('[data-realm-transition]')`));
    i++
  )
    await sleep(100);
  await sleep(2600);
  log.push({
    name: "06-kingdom",
    file: await shoot("06-kingdom"),
    ...JSON.parse(await state()),
  });
  const info = await ev(`JSON.stringify({
    realm: document.querySelector('[data-realm]')?.getAttribute('data-realm'),
    h1: [...document.querySelectorAll('h1')].map((h) => h.textContent),
    level: document.querySelector('[data-thornveil-env]')?.getAttribute('data-level'),
    destinations: [...document.querySelectorAll('[data-destination]')].map((d) => d.getAttribute('data-destination')),
    hotspots: [...document.querySelectorAll('[data-hotspot]')].map((b) => [b.getAttribute('data-hotspot'), Math.round(b.getBoundingClientRect().width)]),
    trays: document.querySelectorAll('[data-tray]').length,
    running: document.getAnimations().filter((a) => a.playState === 'running').length,
    entranceSeen: JSON.parse(localStorage.getItem('nevermore-progress') ?? '{}').state?.entranceSeen?.['thornveil-conservatory'] ?? null,
  })`);

  // A fully restored garden (all three activities recorded, finale seen), entering again.
  await ev(`(() => {
    const saved = JSON.parse(localStorage.getItem('nevermore-progress'));
    saved.state.realms['thornveil-conservatory'].challengesCompleted = ['grow-the-moonflower', 'perfect-habitat', 'shadow-experiment'];
    saved.state.activity['thornveil-conservatory'].finaleSeen = true;
    localStorage.setItem('nevermore-progress', JSON.stringify(saved));
    return true;
  })()`);
  await send("Page.navigate", {
    url: "http://127.0.0.1:4187/realm/thornveil-conservatory",
  });
  for (
    let i = 0;
    i < 40 && !(await ev(`!!document.querySelector('[data-thornveil-entry]')`));
    i++
  )
    await sleep(50);
  for (
    let i = 0;
    i < 100 &&
    (await ev(`!!document.querySelector('[data-realm-transition]')`));
    i++
  )
    await sleep(100);
  await sleep(2600);
  const restored = await ev(
    `JSON.stringify({ level: document.querySelector('[data-thornveil-env]')?.getAttribute('data-level'), entry: document.querySelector('[data-thornveil-entry]')?.getAttribute('data-thornveil-entry') ?? null })`,
  );
  log.push({
    name: "07-kingdom-restored",
    file: await shoot("07-kingdom-restored"),
    restored: JSON.parse(restored),
  });

  writeFileSync(
    join(OUT, "shots.json"),
    `${JSON.stringify({ log, info: JSON.parse(info), errors }, null, 2)}\n`,
  );
  console.log(JSON.stringify({ log, info: JSON.parse(info), errors }, null, 2));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
