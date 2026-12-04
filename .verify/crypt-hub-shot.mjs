// Task 4.1 review: one screenshot of the Clockwork Crypt hub inside the shell, from the app build.
// node .verify/crypt-hub-shot.mjs   (after `npm run build`)
// Serves dist/ with an SPA fallback, opens /realm/clockwork-crypt in headless Edge at 1366×768,
// waits for the valley art and the 0.4 s stand-in entry, then writes a PNG and a short readout.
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
const OUT = join(ROOT, ".verify", "crypt-stills", "hub");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
// node .verify/crypt-hub-shot.mjs [width height]   (default 1366 768)
const W = Number(process.argv[2] ?? 1366);
const H = Number(process.argv[3] ?? 768);
// --still: emulate prefers-reduced-motion, so the Still scene is on and two runs can be compared pixel for pixel.
// --tag <name>: write hub-<tag>-WxH.png instead of the level-0 baseline name.
const STILL = process.argv.includes("--still");
const TAG = process.argv.includes("--tag")
  ? process.argv[process.argv.indexOf("--tag") + 1]
  : null;
const NAME = TAG
  ? `hub-${TAG}-${String(W)}x${String(H)}`
  : `hub-level0-${String(W)}x${String(H)}`;
mkdirSync(OUT, { recursive: true });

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
await new Promise((r) => server.listen(4185, "127.0.0.1", r));

const profile = join(ROOT, ".verify", "edge-c41-hub");
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    "--remote-debugging-port=9348",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    // A virtual screen larger than any test viewport: headless Edge otherwise sizes its surface from the
    // real screen and tiles a capture that is larger than it. (--window-size counts the frame, so it is not used.)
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
        await (await fetch("http://127.0.0.1:9348/json/list")).json()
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
  await send("Runtime.enable");
  if (STILL)
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });
  // --seen: the cinematic was seen before (no reveal birds in the shot); nothing else is saved,
  // so Tick-Tock still greets a first visit, as in the baseline.
  if (process.argv.includes("--seen")) {
    await send("Page.navigate", { url: "http://127.0.0.1:4185/no-such-page" });
    await sleep(800);
    await ev(
      `localStorage.setItem('nevermore-progress', JSON.stringify({ state: { entranceSeen: { 'clockwork-crypt': true } }, version: 0 }))`,
    );
  }
  // A fresh first visit: no saved progress.
  await send("Page.navigate", {
    url: "http://127.0.0.1:4185/realm/clockwork-crypt",
  });
  let ready = false;
  for (let i = 0; i < 150 && !ready; i++) {
    await sleep(100);
    ready = await ev(
      `(() => { const imgs = [...document.querySelectorAll('[data-crypt-env] img')]; return imgs.length > 20 && imgs.every((i) => i.complete && i.naturalWidth > 0) && !document.querySelector('[data-realm-transition]') })()`,
    );
  }
  // Let the camera settle after the stand-in entry.
  await sleep(2500);
  // --legacy-vignette: put back the pre-fix L7 exactly as the old build drew it (the 638-byte SVG
  // was inlined by Vite as a data URI on an <img> at the layer box), for a before/after comparison.
  if (process.argv.includes("--legacy-vignette")) {
    const svg = readFileSync(
      join(ROOT, "src/assets/scenes/realms/clockwork-crypt/l7-vignette.svg"),
      "utf8",
    );
    const uri = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    await ev(`(async () => {
      const div = document.querySelector('[data-layer-art="l7-vignette"]');
      const img = document.createElement('img');
      img.src = ${JSON.stringify(uri)};
      img.alt = '';
      img.draggable = false;
      img.setAttribute('data-layer-art', 'l7-vignette');
      img.setAttribute('data-layer-kind', 'svg');
      img.className = 'absolute max-w-none select-none';
      img.setAttribute('style', div.getAttribute('style').replace(/background:[^;]*;?/, ''));
      div.replaceWith(img);
      await img.decode();
      return true;
    })()`);
    await sleep(500);
  }
  // Fail loudly if the capture surface does not match the viewport (the tiling glitch).
  const surface = await ev(`JSON.stringify([innerWidth, innerHeight])`);
  if (surface !== JSON.stringify([W, H]))
    throw new Error(
      `viewport ${String(surface)} is not ${String(W)}×${String(H)}`,
    );
  // An explicit clip, rendered beyond the window: a headless window larger than the real screen is
  // otherwise captured from a smaller surface and tiled.
  const shot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: W, height: H, scale: 1 },
  });
  const file = join(OUT, `${NAME}.png`);
  writeFileSync(file, Buffer.from(shot.result.data, "base64"));
  const info = await ev(`JSON.stringify({
    ready: ${String(ready)},
    realm: document.querySelector('[data-realm]')?.getAttribute('data-realm'),
    h1: [...document.querySelectorAll('h1')].map((h) => h.textContent),
    level: document.querySelector('[data-crypt-env]')?.getAttribute('data-level'),
    layers: document.querySelectorAll('[data-layer-art]').length,
    imgs: document.querySelectorAll('[data-crypt-env] img').length,
    hotspots: [...document.querySelectorAll('[data-hotspot]')].map((b) => [b.getAttribute('data-hotspot'), Math.round(b.getBoundingClientRect().width)]),
    trays: document.querySelectorAll('[data-tray]').length,
    running: document.getAnimations().filter((a) => a.playState === 'running').length,
    // What the browser rasterises for SVG <img>: each image at its displayed size × DPR², 4 bytes per pixel.
    renderedMB: +([...document.querySelectorAll('[data-crypt-env] img')].reduce((s, i) => { const r = i.getBoundingClientRect(); return s + r.width * r.height * devicePixelRatio * devicePixelRatio * 4 }, 0) / 1048576).toFixed(1),
    dpr: devicePixelRatio,
  })`);
  // Review fix check: rendered boxes of markers and numerals against the bubble, HUD, tray and hotspots.
  const overlaps = await ev(`JSON.stringify((() => {
    const box = (el) => { const r = el.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom } };
    const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
    const named = (sel, name) => [...document.querySelectorAll(sel)].map((el) => ({ id: name(el), b: box(el) }));
    const markers = named('[data-crypt-marker]', (el) => 'marker:' + el.getAttribute('data-crypt-marker'));
    const numerals = named('[data-numerals] path', (el, i) => 'numeral');
    numerals.forEach((n, i) => { n.id = 'numeral-' + i });
    const plaqueDigit = named('[data-curiosity="number-plaque"] svg path', () => 'plaque-digit');
    const ui = [
      ...named('[data-speech-bubble], [role="dialog"], [data-bubble]', () => 'bubble'),
      ...named('[data-back-to-atlas]', () => 'back'),
      ...named('[data-realm-toolbar]', () => 'toolbar'),
      ...named('[data-lanterns]', () => 'lanterns'),
      ...named('h1', () => 'title'),
      ...named('[data-tray]', (el) => 'tray:' + el.getAttribute('data-tray')),
    ];
    const hotspots = named('[data-hotspot]', (el) => 'hotspot:' + el.getAttribute('data-hotspot'));
    const found = [];
    for (const m of markers) {
      for (const u of ui) if (hit(m.b, u.b)) found.push(m.id + ' x ' + u.id);
      // A marker sits at the edge of its own hit circle by design; any other hotspot is a problem.
      for (const h of hotspots) if (h.id.slice(8) !== m.id.slice(7) && hit(m.b, h.b)) found.push(m.id + ' x ' + h.id);
    }
    for (const n of numerals) {
      for (const u of ui) if (hit(n.b, u.b)) found.push(n.id + ' x ' + u.id);
      for (const h of hotspots) if (hit(n.b, h.b)) found.push(n.id + ' x ' + h.id);
      for (const m of markers) if (hit(n.b, m.b)) found.push(n.id + ' x ' + m.id);
    }
    return {
      bubble: ui.filter((u) => u.id === 'bubble').map((u) => [Math.round(u.b.x0), Math.round(u.b.y0), Math.round(u.b.x1), Math.round(u.b.y1)]),
      markers: markers.map((m) => [m.id, Math.round(m.b.x0), Math.round(m.b.y0), Math.round(m.b.x1 - m.b.x0), Math.round(m.b.y1 - m.b.y0)]),
      numerals: numerals.length,
      plaqueDigitAtRest: plaqueDigit.length,
      overlaps: found,
    };
  })())`);
  // Decoded-memory profile: every <img> in the environment, largest first (displayed size × DPR² × 4 bytes).
  const profile =
    await ev(`JSON.stringify([...document.querySelectorAll('[data-crypt-env] img')].map((i) => {
    const r = i.getBoundingClientRect();
    const name = i.getAttribute('data-layer-art') || i.getAttribute('data-sprite') || (i.getAttribute('src') || '').split('/').pop();
    return [name, Math.round(r.width), Math.round(r.height), +((r.width * r.height * devicePixelRatio * devicePixelRatio * 4) / 1048576).toFixed(2)];
  }).sort((a, b) => b[3] - a[3]))`);
  writeFileSync(join(OUT, `${NAME}-profile.json`), `${String(profile)}\n`);
  writeFileSync(
    join(OUT, `${NAME}.json`),
    `${String(info)}\n${String(overlaps)}\n${errors.length ? `errors: ${errors.join(" | ")}\n` : ""}`,
  );
  console.log(file);
  console.log(info);
  console.log(overlaps);
  if (errors.length) console.log("page errors:", errors.join(" | "));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
