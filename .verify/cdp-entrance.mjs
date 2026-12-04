// Scratch: capture a realm's entrance frame by frame with virtual time (Node built-ins only).
// node .verify/cdp-entrance.mjs <outDir> <realmId> <width>x<height>
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const [outDir, realm, size = "1366x768"] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const PORT = 9335;
const profile = resolve(".verify/edge-cdp-entrance");
mkdirSync(outDir, { recursive: true });
const log = [];
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    `--remote-debugging-port=${String(PORT)}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);

async function target() {
  for (let i = 0; i < 60; i++) {
    try {
      const page = (
        await (await fetch(`http://127.0.0.1:${String(PORT)}/json/list`)).json()
      ).find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error("Edge did not start");
}
const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map();
const waiters = [];
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method) {
    for (const w of waiters.splice(0)) w(msg);
  }
});
const send = (method, params = {}) =>
  new Promise((r) => {
    const id = ++seq;
    pending.set(id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true })).result
    ?.result?.value;
const nextEvent = (name) =>
  new Promise((r) => {
    const wait = (msg) => (msg.method === name ? r(msg) : waiters.push(wait));
    waiters.push(wait);
  });

await send("Emulation.setDeviceMetricsOverride", {
  width,
  height,
  deviceScaleFactor: 1,
  mobile: false,
});
// Capture only: without Element.animate, Framer runs every tween in JS, which follows virtual time.
await send("Page.addScriptToEvaluateOnNewDocument", {
  source: "delete Element.prototype.animate;",
});
await send("Page.navigate", { url: `http://localhost:4173/realm/${realm}` });
const t0 = Date.now();
let found = false;
for (let i = 0; i < 400; i++) {
  const state = await evaluate(
    `[!!document.querySelector('[data-realm]'), !!document.querySelector('[data-realm-transition]'), !!document.querySelector('[data-entrance-book]')].join(',')`,
  );
  if (i % 10 === 0 || state?.endsWith("true"))
    log.push(`${String(Date.now() - t0)}ms ${String(state)}`);
  if (state?.endsWith("true")) {
    found = true;
    break;
  }
  await sleep(15);
}
if (found) {
  await send("Emulation.setVirtualTimePolicy", { policy: "pause" });
  await evaluate(
    `(() => { for (const a of document.getAnimations()) { a.pause(); a.__c0 = Number(a.currentTime ?? 0); a.__k = 0 } })()`,
  );
  for (let f = 0; f < 8; f++) {
    const done = nextEvent("Emulation.virtualTimeBudgetExpired");
    await send("Emulation.setVirtualTimePolicy", {
      policy: "advance",
      budget: 280,
    });
    await done;
    // Browser-run (WAAPI) animations follow the real clock: pin each to the same virtual time.
    await evaluate(`(() => {
      for (const a of document.getAnimations()) {
        if (a.__c0 === undefined) { a.__c0 = Number(a.currentTime ?? 0); a.__k = ${String(f)} }
        a.pause();
        a.currentTime = a.__c0 + (${String(f)} + 1 - a.__k) * 280;
      }
    })()`);
    await sleep(150);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(
      join(outDir, `${realm}-entrance-${String(f)}-${size}.png`),
      Buffer.from(shot.result.data, "base64"),
    );
    const probe = await evaluate(`JSON.stringify((() => {
      const t = document.querySelector('[data-realm-transition]');
      const b = document.querySelector('[data-entrance-book]');
      const veil = document.querySelector('[data-book-opens] > div');
      const r = (el) => el ? (({ x, y, width, height }) => [x, y, width, height].map(Math.round))(el.getBoundingClientRect()) : null;
      return { t: r(t), tOpacity: t && getComputedStyle(t).opacity, tZ: t && getComputedStyle(t).zIndex, book: r(b), bookStyle: b && b.getAttribute('style'), veil: veil && getComputedStyle(veil).opacity, veilBg: veil && getComputedStyle(veil).backgroundColor, top: (() => { const e = document.elementFromPoint(683, 384); return e ? e.tagName + ' ' + (e.getAttribute('class') || '').slice(0, 60) : null })() };
    })())`);
    log.push(
      `frame ${String(f)} at virtual ${String((f + 1) * 280)}ms ${String(probe)}`,
    );
  }
}
writeFileSync(
  join(outDir, `${realm}-entrance-${size}.log`),
  `${log.join("\n")}\n`,
);
ws.close();
edge.kill();
await sleep(1200);
rmSync(profile, { recursive: true, force: true });
