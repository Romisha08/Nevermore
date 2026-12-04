// Spec 05 Checkpoint 1: screenshots of every selection mode, the Change explorer
// lantern over the Atlas, and an overlap check, through the DevTools protocol
// against `npm run preview` (http://localhost:4173). Node built-ins only.
//   node .verify/spec05-shots.mjs
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const OUT = resolve(".verify/spec05-shots");
const PORT = 9334;
const BASE = "http://localhost:4173";
const profile = resolve(".verify/edge-cdp-05");
mkdirSync(OUT, { recursive: true });

const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });

async function target() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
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
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
const waitFor = async (expr, tries = 80) => { for (let i = 0; i < tries; i++) { if (await evaluate(expr)) return true; await sleep(200); } return false; };
const shoot = async (name) => { const s = await send("Page.captureScreenshot", { format: "png" }); writeFileSync(join(OUT, `${name}.png`), Buffer.from(s.result.data, "base64")); };
const click = (selector) => evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true })()`);
const clickText = (text) => evaluate(`(() => { const el = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') ?? b.textContent).trim() === ${JSON.stringify(text)}); if (!el) return false; el.click(); return true })()`);
async function type(selector, text) {
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`);
  await send("Input.insertText", { text });
}
const SEL_HEADING = `document.querySelector('h1')?.textContent?.includes('exploring tonight')`;
const ATLAS_READY = `!!document.querySelector('[data-atlas]') && !!document.querySelector('[data-change-explorer]')`;

const report = [];
const VIEWPORTS = [
  ["1920x1080", 1920, 1080, false],
  ["1366x768", 1366, 768, false],
  ["390x844", 390, 844, true],
];
const EXTRA_ATLAS = [[1280, 720], [1536, 864], [2560, 1440], [3440, 1440], [1024, 768], [844, 390], [360, 740]];

async function fresh(seed = "") {
  await send("Page.navigate", { url: `${BASE}/intro` });
  await sleep(600);
  await evaluate(`localStorage.clear(); sessionStorage.clear(); ${seed}; true`);
}

for (const reduced of [false, true]) {
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
  for (const [label, width, height, mobile] of VIEWPORTS) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    const tag = `${label}${reduced ? "-reduced" : ""}`;

    // 1. New device: create view.
    await fresh();
    await send("Page.navigate", { url: `${BASE}/atlas` });
    await waitFor(SEL_HEADING);
    await sleep(700);
    await shoot(`${tag}-1-create-empty`);
    await type("input[type=text]", "Ada");
    await sleep(200);
    await shoot(`${tag}-2-create-typed`);
    await clickText("Start exploring");
    const atlasOk = await waitFor(ATLAS_READY, 120);
    await sleep(2600);
    await shoot(`${tag}-3-atlas-change-explorer`);

    // 2. List view with three explorers.
    await clickText("Change explorer (Ada)");
    await waitFor(SEL_HEADING);
    await clickText("New explorer");
    await sleep(300);
    await type("input[type=text]", "Benjamin");
    await clickText("Start exploring");
    await waitFor(ATLAS_READY, 120);
    await clickText("Change explorer (Benjamin)");
    await waitFor(SEL_HEADING);
    await sleep(700);
    await shoot(`${tag}-4-list`);

    // 3. Grown-ups: parent check, panel, confirmation.
    await clickText("For grown-ups");
    await sleep(400);
    await shoot(`${tag}-5-parent-check`);
    const q = await evaluate(`document.querySelector('label')?.textContent`);
    const m = /(\d) \u00d7 (\d)/.exec(q ?? "");
    if (m) await type("input[type=text]", String(Number(m[1]) * Number(m[2])));
    await clickText("Continue");
    await sleep(400);
    await shoot(`${tag}-6-grown-ups`);
    await clickText("Remove explorer: Benjamin");
    await sleep(400);
    await shoot(`${tag}-7-confirm`);
    await clickText("Keep explorer");
    await clickText("Done");

    // 4. Migration prompt and full slots (seeded storage).
    await fresh(`localStorage.setItem('nevermore-progress', JSON.stringify({ state: { hasSeenOpening: true, realms: { 'hollow-hearth': { visited: true, challengesCompleted: [], unlockedAt: null } } }, version: 0 }))`);
    await send("Page.navigate", { url: `${BASE}/atlas` });
    await waitFor(SEL_HEADING);
    await sleep(700);
    await shoot(`${tag}-8-migrate`);
    const five = JSON.stringify({ state: { profiles: ["moon", "star", "drop", "leaf", "key"].map((l, i) => ({ id: `p${i}`, name: ["Ada", "Ben", "Cy", "Dot", "Eli"][i], lantern: l, storageKey: i === 0 ? "nevermore-progress" : `nevermore-progress:p${i}`, createdAt: `2026-12-0${i + 1}T00:00:00.000Z`, lastPlayedAt: `2026-12-0${i + 1}T00:00:00.000Z` })) }, version: 1 });
    await fresh(`localStorage.setItem('nevermore-profiles', ${JSON.stringify(five)})`);
    await send("Page.navigate", { url: `${BASE}/atlas` });
    await waitFor(SEL_HEADING);
    await sleep(700);
    await shoot(`${tag}-9-full`);
    report.push(`${tag}: atlas reached=${atlasOk}`);
  }
}

// Overlap check for the Change explorer lantern across more Atlas sizes (no reduced motion).
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
const OVERLAP = `(() => {
  const b = document.querySelector('[data-change-explorer]')?.getBoundingClientRect();
  if (!b) return 'no button';
  const hits = [];
  const els = [...document.querySelectorAll('[data-atlas] button, [data-atlas] a, [data-atlas] [role=button], [data-atlas] h1, [data-map-tools], [data-atlas-dock] *, [aria-label*="sound" i], [aria-label*="mute" i]')];
  for (const el of els) {
    if (el.closest('[data-change-explorer]')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const ov = !(r.right <= b.left || r.left >= b.right || r.bottom <= b.top || r.top >= b.bottom);
    if (ov) hits.push((el.getAttribute('aria-label') || el.tagName + (el.textContent || '').trim().slice(0, 30)) + ' @' + [r.left, r.top, r.width, r.height].map(Math.round).join(','));
  }
  return JSON.stringify({ button: [b.left, b.top, b.width, b.height].map(Math.round), hits });
})()`;
const sizes = [...VIEWPORTS.map(([, w, h, m]) => [w, h, m]), ...EXTRA_ATLAS.map(([w, h]) => [w, h, w < 900 || h < 500])];
await fresh();
await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `${BASE}/atlas` });
await waitFor(SEL_HEADING);
await type("input[type=text]", "Ada");
await clickText("Start exploring");
await waitFor(ATLAS_READY, 120);
for (const [w, h, mobile] of sizes) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send("Page.reload", {});
  await waitFor(ATLAS_READY, 120);
  await sleep(2600);
  const res = await evaluate(OVERLAP);
  await shoot(`overlap-${w}x${h}`);
  report.push(`overlap ${w}x${h}: ${res}`);
}

ws.close();
edge.kill();
await sleep(1500);
rmSync(profile, { recursive: true, force: true });
writeFileSync(join(OUT, "report.txt"), report.join("\n") + "\n");
console.log(report.join("\n"));
