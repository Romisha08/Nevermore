// PA1 diagnosis: every frame from 4.0 to 6.7 s of a clean first entry, with the opacity of the
// veil, haze, glow, painted panel and camera, the camera's scale, and the running Web Animations
// on the veil. node .verify/pa1-reveal-probe.mjs <baseUrl> <label>
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const BASE = process.argv[2];
const LABEL = process.argv[3];
const OUT = join(ROOT, ".verify", "atelier-shots", "diag");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(OUT, { recursive: true });
const profile = join(ROOT, ".verify", `edge-probe-${LABEL}`);
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9362", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--screen-info={0,0 3840x2160}", "about:blank"], { stdio: "ignore" });
let ws;
const finish = (code) => {
  try { ws?.close(); } catch { /* closed */ }
  spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], { stdio: "ignore" });
  setTimeout(() => { rmSync(profile, { recursive: true, force: true }); process.exit(code); }, 1500);
};
setTimeout(() => { console.log("WATCHDOG"); finish(3); }, 3 * 60_000).unref();
try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try { url = (await (await fetch("http://127.0.0.1:9362/json/list")).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ }
    if (!url) await sleep(250);
  }
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let seq = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      window.__p = { t0: null, rows: [] };
      new MutationObserver(() => { if (window.__p.t0 === null && document.querySelector('[data-atelier-entry]')) window.__p.t0 = performance.now(); }).observe(document, { childList: true, subtree: true });
      const op = (s) => { const e = document.querySelector(s); return e ? +(+getComputedStyle(e).opacity).toFixed(3) : null };
      const tick = () => {
        const p = window.__p;
        if (p.t0 !== null) {
          const t = performance.now() - p.t0;
          if (t >= 4000 && t < 6700) {
            const cam = document.querySelector('[data-atelier-camera]');
            const veil = document.querySelector('[data-atelier-veil]');
            p.rows.push([Math.round(t), op('[data-atelier-veil]'), op('[data-atelier-haze]'), op('[data-atelier-glow]'), op('[data-atelier-panel]'), op('[data-atelier-camera]'), cam ? getComputedStyle(cam).transform : null, veil ? veil.getAnimations().length : null, veil ? veil.style.opacity : null]);
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    })()`,
  });
  await send("Page.navigate", { url: `${BASE}/no-such-page` });
  await sleep(1500);
  await ev(`localStorage.clear()`);
  await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
  await sleep(8500);
  const p = JSON.parse(await ev(`JSON.stringify(window.__p)`));
  // Any frame where the veil gets darker again after it started to lift is a flicker.
  let lifted = false;
  let prev = 1;
  const flickers = [];
  for (const r of p.rows) {
    const v = r[1];
    if (v === null) continue;
    if (v < 0.999) lifted = true;
    if (lifted && v > prev + 0.02) flickers.push([r[0], prev, v]);
    prev = v;
  }
  const report = { columns: ["ms", "veil", "haze", "glow", "panel", "camera", "cameraTransform", "veilWaapi", "veilInlineOpacity"], flickers, rows: p.rows };
  writeFileSync(join(OUT, `reveal-${LABEL}.json`), `${JSON.stringify(report)}\n`);
  console.log(JSON.stringify({ frames: p.rows.length, flickers }));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
