// PA1 review stills: a clean first entry of /realm/peculiar-atelier, captured at the owner's
// nine times. node .verify/pa1-review.mjs <baseUrl> <label>
// One fresh navigation per still (no saved progress), timed from the moment the entrance is
// inserted. Every run also logs, frame by frame: when the camera starts to travel (should be
// 5.2 s), when the doorway glow starts (4.3 s), the veil's lowest opacity before 5.2 s (must stay
// 1), and when the entrance ends (6.5 s). Then one repeat-entry still (seen flag set).
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const BASE = process.argv[2];
const LABEL = process.argv[3];
const OUT = join(ROOT, ".verify", "atelier-shots", "review", LABEL);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const TIMES = [0, 500, 1500, 2500, 3500, 4500, 5200, 5800, 6500];
mkdirSync(OUT, { recursive: true });

const port = LABEL === "dev" ? 9371 : 9372;
const profile = join(ROOT, ".verify", `edge-review-${LABEL}`);
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--screen-info={0,0 3840x2160}", "about:blank"], { stdio: "ignore" });
let ws;
const finish = (code) => {
  try { ws?.close(); } catch { /* closed */ }
  spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], { stdio: "ignore" });
  setTimeout(() => { rmSync(profile, { recursive: true, force: true }); process.exit(code); }, 1500);
};
setTimeout(() => { console.log("WATCHDOG"); finish(3); }, 6 * 60_000).unref();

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
    else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
  });
  const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      const d = window.__r = { t0: null, cameraAt: null, glowAt: null, endAt: null, veilMinBefore5200: 1, frames: 0 };
      new MutationObserver(() => {
        const e = document.querySelector('[data-atelier-entry]');
        if (d.t0 === null && e) d.t0 = performance.now();
        if (d.t0 !== null && d.endAt === null && !e) d.endAt = Math.round(performance.now() - d.t0);
      }).observe(document, { childList: true, subtree: true });
      const tick = () => {
        if (d.t0 !== null && d.endAt === null) {
          d.frames += 1;
          const t = performance.now() - d.t0;
          const cam = document.querySelector('[data-atelier-camera]');
          const glow = document.querySelector('[data-atelier-glow]');
          const veil = document.querySelector('[data-atelier-veil]');
          if (cam && d.cameraAt === null && getComputedStyle(cam).transform !== 'none') d.cameraAt = Math.round(t);
          if (glow && d.glowAt === null && +getComputedStyle(glow).opacity > 0.02) d.glowAt = Math.round(t);
          if (veil && t < 5200) d.veilMinBefore5200 = Math.min(d.veilMinBefore5200, +getComputedStyle(veil).opacity);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    })()`,
  });
  const fresh = async (seen) => {
    await send("Page.navigate", { url: `${BASE}/no-such-page` });
    await sleep(1200);
    await ev(`localStorage.clear()`);
    if (seen) await ev(`localStorage.setItem('nevermore-progress', JSON.stringify({ state: { entranceSeen: { 'peculiar-atelier': true } }, version: 0 }))`);
    await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
    for (let i = 0; i < 1500; i++) { if (await ev(`window.__r && window.__r.t0 !== null`)) return; await sleep(2); }
    throw new Error("the entrance did not mount");
  };
  const elapsed = () => ev(`performance.now() - window.__r.t0`);
  const capture = async (name) => {
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1366, height: 768, scale: 1 } });
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(shot.result.data, "base64"));
  };

  const results = [];
  for (const at of TIMES) {
    await fresh(false);
    let now = await elapsed();
    if (at - now > 60) await sleep(at - now - 40);
    while ((now = await elapsed()) < at) await sleep(2);
    const capturedAt = Math.round(await elapsed());
    await capture(`t${String(at).padStart(4, "0")}`);
    const state = await ev(`JSON.stringify({ entry: document.querySelector('[data-atelier-entry]')?.getAttribute('data-atelier-entry') ?? null, caption: document.querySelector('[data-atelier-caption]')?.textContent ?? null, placeholderCovered: !!document.querySelector('[data-realm-transition]') })`);
    // Let this run finish, so its frame log covers the whole entrance.
    for (let i = 0; i < 100 && !(await ev(`window.__r.endAt !== null`)); i++) await sleep(100);
    const log = JSON.parse(await ev(`JSON.stringify(window.__r)`));
    results.push({ at, capturedAt, ...JSON.parse(state), cameraAt: log.cameraAt, glowAt: log.glowAt, endAt: log.endAt, veilMinBefore5200: +log.veilMinBefore5200.toFixed(3), frames: log.frames });
  }
  await fresh(true);
  let now = await elapsed();
  while ((now = await elapsed()) < 700) await sleep(5);
  await capture("repeat-0700");

  const report = { base: BASE, results, errors };
  writeFileSync(join(OUT, "review.json"), `${JSON.stringify(report, null, 1)}\n`);
  console.log(JSON.stringify(report));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
