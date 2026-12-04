// Checks that The Living Brushes plays in full on every Atelier entry, in headless Edge 1366×768:
// 1. first entry (clean save), 2. leave to the Atlas and re-enter, 3. refresh while in the kingdom.
// For each case it samples the page live (no freezing) and records, over the entry:
//   - mode (data-atelier-entry), brush count, whether the old shutter ever appeared,
//   - the veil opacity at about 1 s (black void), the stroke count, and when the entry ended.
// It also saves a still at about 2.5 s (brushes and paint) and one just after the reveal.
// node .verify/p6-entry-cases.mjs <baseUrl>
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const BASE = process.argv[2] ?? "http://localhost:4175";
const OUT = join(ROOT, ".verify", "atelier-shots", "entry-cases");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(OUT, { recursive: true });

const port = 9393;
const profile = join(ROOT, ".verify", "edge-p6-entry");
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let ws;
const finish = (code) => {
  try { ws?.close(); } catch { /* closed */ }
  // Only the Edge this script started.
  spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], { stdio: "ignore" });
  setTimeout(() => { rmSync(profile, { recursive: true, force: true }); process.exit(code); }, 1500);
};
setTimeout(() => { console.log("WATCHDOG"); finish(3); }, 3 * 60_000).unref();

try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ }
    if (!url) await sleep(250);
  }
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let seq = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails?.exception?.description ?? m.params.exceptionDetails?.text);
  });
  const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  const shot = async (name) => {
    const s = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1366, height: 768, scale: 1 } });
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(s.result.data, "base64"));
  };
  const sample = () => ev(`(() => {
    const e = document.querySelector('[data-atelier-entry]');
    const veil = document.querySelector('[data-atelier-veil]');
    return { mode: e?.getAttribute('data-atelier-entry') ?? null,
      brushes: document.querySelectorAll('[data-atelier-brush]').length,
      strokes: document.querySelectorAll('[data-atelier-stroke]').length,
      shutter: !!document.querySelector('[data-atelier-shutter]'),
      veil: veil ? +getComputedStyle(veil).opacity : null,
      hub: !!document.querySelector('[data-atelier-env]') };
  })()`);

  /** Watches one entry from the moment it mounts until it ends. */
  const watch = async (name) => {
    const t0Wait = Date.now();
    while (!(await ev(`!!document.querySelector('[data-atelier-entry]')`)) && Date.now() - t0Wait < 10_000) await sleep(20);
    const t0 = Date.now();
    const samples = [];
    let shot1 = false;
    let shot2 = false;
    for (;;) {
      const s = await sample();
      const t = Date.now() - t0;
      samples.push({ t, ...s });
      if (!shot1 && t >= 2500) { shot1 = true; await shot(`${name}-a-brushes-and-paint`); }
      if (!s.mode) break;
      if (t > 12_000) break;
      await sleep(60);
    }
    await sleep(300);
    if (!shot2) { shot2 = true; await shot(`${name}-b-revealed-hub`); }
    const during = samples.filter((s) => s.mode);
    const at1s = during.find((s) => s.t >= 900);
    return {
      name,
      modes: [...new Set(during.map((s) => s.mode))],
      maxBrushes: Math.max(0, ...during.map((s) => s.brushes)),
      maxStrokes: Math.max(0, ...during.map((s) => s.strokes)),
      shutterEverShown: during.some((s) => s.shutter),
      veilAtAbout1s: at1s?.veil ?? null,
      endedAtMs: samples.find((s) => !s.mode)?.t ?? null,
      hubAfter: samples[samples.length - 1]?.hub ?? false,
    };
  };

  const results = [];
  // A clean save.
  await send("Page.navigate", { url: `${BASE}/no-such-page` });
  await sleep(1200);
  await ev(`localStorage.clear()`);

  // 1. First entry.
  await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
  results.push(await watch("1-first-entry"));
  const flagAfterFirst = await ev(`JSON.parse(localStorage.getItem('nevermore-progress') || '{}').state?.entranceSeen?.['peculiar-atelier'] ?? null`);

  // 2. Leave to the Atlas through the app's own Back button, then re-enter by URL.
  await ev(`(() => { const b = [...document.querySelectorAll('button, a')].find((el) => /Back to the Atlas/.test(el.textContent || '')); b?.click(); return !!b })()`);
  await sleep(2500);
  const onAtlas = await ev(`location.pathname`);
  await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
  results.push(await watch("2-leave-and-reenter"));

  // 3. Refresh while in the kingdom. Also set the old seen flag first, as an older build would.
  await ev(`(() => { const k = 'nevermore-progress'; const s = JSON.parse(localStorage.getItem(k) || '{}'); if (s.state) { s.state.entranceSeen = { ...(s.state.entranceSeen || {}), 'peculiar-atelier': true }; localStorage.setItem(k, JSON.stringify(s)); } return true })()`);
  await send("Page.reload", { ignoreCache: false });
  results.push(await watch("3-refresh"));

  const report = { base: BASE, flagAfterFirst, pathAfterBack: onAtlas, results, errors };
  writeFileSync(join(OUT, "entry-cases.json"), `${JSON.stringify(report, null, 1)}\n`);
  console.log(JSON.stringify(report));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
