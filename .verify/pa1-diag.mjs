// PA1 diagnosis: what headless Edge actually shows on /realm/peculiar-atelier.
// node .verify/pa1-diag.mjs <baseUrl> <label>
// For a clean state and for a saved "seen" flag, samples every frame for 8 s: the entry mode,
// the veil's opacity, which entrance layers exist, and whether the placeholder page is exposed.
// Writes .verify/atelier-shots/diag/<label>.json and a still at 0.9 s for each state.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const BASE = process.argv[2] ?? "http://127.0.0.1:5173";
const LABEL = process.argv[3] ?? "dev";
const OUT = join(ROOT, ".verify", "atelier-shots", "diag");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(OUT, { recursive: true });

const profile = join(ROOT, ".verify", `edge-diag-${LABEL}`);
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9361", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--screen-info={0,0 3840x2160}", "about:blank"], { stdio: "ignore" });
let ws;
const finish = (code) => {
  try { ws?.close(); } catch { /* closed */ }
  spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], { stdio: "ignore" });
  setTimeout(() => { rmSync(profile, { recursive: true, force: true }); process.exit(code); }, 1500);
};
setTimeout(() => { console.log("WATCHDOG"); finish(3); }, 4 * 60_000).unref();

try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try { url = (await (await fetch("http://127.0.0.1:9361/json/list")).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch { /* starting */ }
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
    else if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) errors.push(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300)}`);
  });
  const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      window.__d = { t0: null, samples: [], mounts: 0 };
      new MutationObserver(() => {
        const e = document.querySelector('[data-atelier-entry]');
        if (e && !e.__seen) { e.__seen = true; window.__d.mounts += 1; if (window.__d.t0 === null) window.__d.t0 = performance.now(); }
      }).observe(document, { childList: true, subtree: true });
      const tick = () => {
        const d = window.__d;
        if (d.t0 !== null && performance.now() - d.t0 < 8000) {
          const q = (s) => document.querySelector(s);
          const veil = q('[data-atelier-veil]');
          const t = q('[data-realm-transition]');
          d.samples.push([
            Math.round(performance.now() - d.t0),
            q('[data-atelier-entry]')?.getAttribute('data-atelier-entry') ?? '-',
            veil ? +(+getComputedStyle(veil).opacity).toFixed(3) : null,
            t ? +(+getComputedStyle(t).opacity).toFixed(3) : null,
            document.querySelectorAll('[data-atelier-brush]').length,
            !!q('[data-atelier-shutter]'),
            (() => { try { return JSON.parse(localStorage.getItem('nevermore-progress')).state.entranceSeen['peculiar-atelier'] } catch { return null } })(),
          ]);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    })()`,
  });

  const report = {};
  for (const state of ["clean", "seen"]) {
    await send("Page.navigate", { url: `${BASE}/no-such-page` });
    await sleep(1500);
    await ev(`localStorage.clear()`);
    if (state === "seen") await ev(`localStorage.setItem('nevermore-progress', JSON.stringify({ state: { entranceSeen: { 'peculiar-atelier': true } }, version: 0 }))`);
    await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
    for (let i = 0; i < 600; i++) { if (await ev(`window.__d && window.__d.t0 !== null`)) break; await sleep(10); }
    while ((await ev(`performance.now() - window.__d.t0`)) < 900) await sleep(5);
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1366, height: 768, scale: 1 } });
    writeFileSync(join(OUT, `${LABEL}-${state}-0.9s.png`), Buffer.from(shot.result.data, "base64"));
    await sleep(7500);
    const d = JSON.parse(await ev(`JSON.stringify(window.__d)`));
    // Keep one sample per ~100 ms, and every change of entry mode, layers or flag.
    const kept = [];
    let last = "";
    for (const s of d.samples) {
      const key = JSON.stringify(s.slice(1, 2).concat(s.slice(4)));
      if (key !== last || s[0] - (kept[kept.length - 1]?.[0] ?? -1000) >= 250) { kept.push(s); last = key; }
    }
    const endedAt = d.samples.find((s) => s[1] === "-")?.[0] ?? null;
    report[state] = { mounts: d.mounts, endedAtMs: endedAt, columns: ["ms", "entry", "veilOpacity", "transitionOpacity", "brushes", "shutter", "seenFlag"], samples: kept };
  }
  report.errors = errors;
  writeFileSync(join(OUT, `${LABEL}.json`), `${JSON.stringify(report, null, 1)}\n`);
  console.log(JSON.stringify({ clean: { mounts: report.clean.mounts, endedAtMs: report.clean.endedAtMs }, seen: { mounts: report.seen.mounts, endedAtMs: report.seen.endedAtMs }, errors: errors.length }));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
