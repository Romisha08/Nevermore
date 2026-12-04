// Task 4.5s: render the Clockwork Crypt entrance stills for Checkpoint 4a (design 5.3.11).
// node .verify/crypt-stills.mjs  (after: npx vite build --config .verify/crypt-stills-harness/vite.config.mjs)
// Writes .verify/crypt-stills/entrance/<still>-<w>x<h>.png, stats.json and contact-sheet.png.
// Node built-ins only; starts and stops its own headless Edge and static server.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, ".verify", "crypt-stills-harness", "dist");
const OUT = join(ROOT, ".verify", "crypt-stills", "entrance");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const SIZES = [
  [1366, 768],
  [1920, 1080],
];
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith("--"));
mkdirSync(OUT, { recursive: true });
const log = (...a) => console.log(...a);

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
};
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const base = path.startsWith("/out/") ? OUT : DIST;
  const file = join(
    base,
    path.startsWith("/out/")
      ? path.slice(5)
      : path === "/"
        ? "index.html"
        : path,
  );
  try {
    const body = readFileSync(file);
    res.writeHead(200, {
      "content-type": TYPES[extname(file)] ?? "application/octet-stream",
    });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(4182, "127.0.0.1", r));

const profile = join(ROOT, ".verify", "edge-a8-stills");
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    "--remote-debugging-port=9345",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const watchdog = setTimeout(() => {
  log("WATCHDOG");
  finish(3);
}, 6 * 60_000);
let ws;
function finish(code) {
  try {
    ws?.close();
  } catch {
    /* closed */
  }
  spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], {
    stdio: "ignore",
  });
  server.close();
  clearTimeout(watchdog);
  setTimeout(() => {
    rmSync(profile, { recursive: true, force: true });
    process.exit(code);
  }, 1500);
}

try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (
        await (await fetch("http://127.0.0.1:9345/json/list")).json()
      ).find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
  if (!url) throw new Error("Edge gave no DevTools URL");
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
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
        `${expression}: ${JSON.stringify(r.result.exceptionDetails).slice(0, 600)}`,
      );
    return r.result?.result?.value;
  };
  const shot = async (file) => {
    const s = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(OUT, file), Buffer.from(s.result.data, "base64"));
  };
  const open = async (path, w, h) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: `http://127.0.0.1:4182${path}` });
    for (let i = 0; i < 100; i++) {
      if (
        await ev(
          "document.readyState === 'complete' && (document.documentElement.dataset.ready !== undefined || !location.pathname.endsWith('/'))",
        ).catch(() => false)
      )
        return;
      await sleep(100);
    }
    throw new Error(`page ${path} did not load`);
  };

  const stats = { renderer: null, stills: [] };
  const [w0, h0] = SIZES[0];
  await open("/", w0, h0);
  stats.renderer = await ev(
    `(() => { const gl = document.createElement('canvas').getContext('webgl2'); const i = gl.getExtension('WEBGL_debug_renderer_info'); const r = gl.getParameter(i.UNMASKED_RENDERER_WEBGL); gl.getExtension('WEBGL_lose_context').loseContext(); return r })()`,
  );
  const ids = (await ev("window.__stills.ids()")).filter(
    (id) => !ONLY.length || ONLY.includes(id),
  );
  const face = await ev("window.__stills.face()");
  for (const [w, h] of SIZES) {
    await open("/", w, h);
    for (const id of ids) {
      const t0 = Date.now();
      const s = await ev(`window.__stills.render(${JSON.stringify(id)})`);
      await sleep(150);
      const file = `${id}-${w}x${h}.png`;
      await shot(file);
      stats.stills.push({
        id,
        size: `${w}x${h}`,
        file,
        ms: Date.now() - t0,
        ...s,
      });
      log(file, JSON.stringify(s));
    }
    await ev("window.__stills.dispose()");
  }
  writeFileSync(
    join(OUT, "stats.json"),
    JSON.stringify({ ...stats, face }, null, 1),
  );

  // Contact sheet: every still at 1366×768, the face parameters and the budget readout.
  const small = stats.stills.filter((s) => s.size === "1366x768");
  const max = (k) => Math.max(...stats.stills.map((s) => s[k]));
  const row = (k, v, limit) =>
    `<tr><td>${k}</td><td>${v}</td><td>${limit}</td></tr>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
    body{margin:0;background:#1A1430;color:#EEF0F8;font:15px Segoe UI,sans-serif;padding:16px;width:1868px}
    h1{font-size:22px;margin:0 0 10px;color:#FFCF7A} .grid{display:grid;grid-template-columns:repeat(3,600px);gap:14px}
    figure{margin:0} img{width:600px;height:337px;display:block;border:1px solid #2E2654} figcaption{color:#FFCF7A;margin:4px 0 0}
    table{border-collapse:collapse;margin-top:14px} td,th{border:1px solid #2E2654;padding:4px 10px;text-align:left} th{color:#FFCF7A}
    .cols{display:flex;gap:40px}</style></head><body>
    <h1>Clockwork Crypt entrance, Checkpoint 4a stills (1366×768 shown; 1920×1080 rendered too)</h1>
    <div class="grid">${small.map((s) => `<figure><img src="/out/${s.file}"><figcaption>${s.id}</figcaption></figure>`).join("")}</div>
    <div class="cols"><table><tr><th>Face parameter</th><th>Value</th><th>Rule</th></tr>
    ${row("Eye opening (stills)", "0.35, 0.48 (rest), 0.60", `${face.eyeOpening.min} to ${face.eyeOpening.max}`)}
    ${row("Iris colour", `${face.irisInk} (palette), glow ${face.irisGlow}`, "warm amber, never red")}
    ${row("Catch-light", face.glintInk, "palette")}
    ${row("Smile", `arc ${face.smile.arcDeg}°, sag ${face.smile.depth}, groove ${face.smile.groove}`, "shallow, engraved")}
    ${row("Never", face.never.join(", "), "child-safety checklist")}
    </table><table><tr><th>Budget (max over stills)</th><th>Measured</th><th>Limit</th></tr>
    ${row("Triangles", max("triangles").toLocaleString("en"), "about 160,000; hard cap 250,000")}
    ${row("Draw calls", max("drawCalls"), "100")}
    ${row("Textures", `${max("textures")} (${max("textureMB")} MB with mipmaps)`, "6 × 1024², 48 MB")}
    ${row("Lights", max("lights"), "4")}
    ${row("Dust motes", max("dust"), "400")}
    ${row("Pixels drawn", max("pixels").toLocaleString("en"), "1,000,000")}
    ${row("Renderer", stats.renderer, "headless Edge")}
    </table></div></body></html>`;
  writeFileSync(join(OUT, "contact-sheet.html"), html);
  await open("/out/contact-sheet.html", 1900, 1500);
  await sleep(800);
  const hgt = await ev("document.body.scrollHeight");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1900,
    height: hgt + 20,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await sleep(300);
  await shot("contact-sheet.png");
  log("contact sheet written");
  finish(0);
} catch (err) {
  log("ERROR", String(err?.stack ?? err));
  finish(1);
}
