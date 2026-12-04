// Spec 05 Checkpoint 1 correction: re-measure the Change explorer lantern at
// the given sizes only (same overlap rule as spec05-shots.mjs), against
// `npm run preview`. Writes PNGs and recheck.txt to .verify/spec05-shots/.
//   node .verify/spec05-recheck.mjs 844x390 390x844 1366x768
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUT = resolve(".verify/spec05-shots");
const PORT = 9335;
const BASE = "http://localhost:4173";
const profile = resolve(".verify/edge-cdp-05r");
const sizes = process.argv.slice(2).map((s) => s.split("x").map(Number));

const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
async function target() {
  for (let i = 0; i < 80; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* starting */ }
    await sleep(250);
  }
  throw new Error("Edge did not start");
}
const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
const waitFor = async (expr, tries = 120) => { for (let i = 0; i < tries; i++) { if (await evaluate(expr)) return true; await sleep(200); } return false; };
const ATLAS_READY = `!!document.querySelector('[data-atlas]') && !!document.querySelector('[data-change-explorer]')`;

// Same rule as spec05-shots.mjs, plus Morrow's own picture by name.
const OVERLAP = `(() => {
  const b = document.querySelector('[data-change-explorer]')?.getBoundingClientRect();
  if (!b) return 'no button';
  const hits = [];
  const els = [...document.querySelectorAll('[data-atlas] button, [data-atlas] a, [data-atlas] [role=button], [data-atlas] h1, [data-map-tools], [data-atlas-dock] *, [aria-label*="sound" i], [aria-label*="mute" i], [data-marker] *')];
  for (const el of els) {
    if (el.closest('[data-change-explorer]')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (!(r.right <= b.left || r.left >= b.right || r.bottom <= b.top || r.top >= b.bottom))
      hits.push((el.getAttribute('aria-label') || el.tagName + (el.textContent || '').trim().slice(0, 30)) + ' @' + [r.left, r.top, r.width, r.height].map(Math.round).join(','));
  }
  const inView = b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight;
  const dock = document.querySelector('[data-atlas-dock]')?.getBoundingClientRect();
  return JSON.stringify({ button: [b.left, b.top, b.width, b.height].map(Math.round), dockRight: dock ? Math.round(dock.right) : null, inView, hits });
})()`;

// Seed one explorer through the real UI, then measure each size after a reload.
await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `${BASE}/intro` });
await sleep(600);
await evaluate(`localStorage.clear(); sessionStorage.clear(); true`);
await send("Page.navigate", { url: `${BASE}/atlas` });
await waitFor(`document.querySelector('h1')?.textContent?.includes('exploring tonight')`);
await evaluate(`document.querySelector('input[type=text]').focus()`);
await send("Input.insertText", { text: "Ada" });
await evaluate(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Start exploring').click()`);
await waitFor(ATLAS_READY);

const report = [];
for (const [w, h] of sizes) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 || h < 500 });
  await send("Page.reload", {});
  const ready = await waitFor(ATLAS_READY);
  await sleep(3000); // arrival settle, and the button's dock measurement
  const res = await evaluate(OVERLAP);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `recheck-${w}x${h}.png`), Buffer.from(shot.result.data, "base64"));
  report.push(`recheck ${w}x${h}: ready=${ready} ${res}`);
}
ws.close();
edge.kill();
await sleep(1500);
rmSync(profile, { recursive: true, force: true });
writeFileSync(join(OUT, "recheck.txt"), report.join("\n") + "\n");
console.log(report.join("\n"));
