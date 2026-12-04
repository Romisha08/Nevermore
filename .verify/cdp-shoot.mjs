// Screenshots through the DevTools protocol (Node built-ins only, global WebSocket).
// node .verify/cdp-shoot.mjs <outDir> <name>=<width>x<height>[@query] ...
// Waits until every <img> in the Atlas has loaded and the page fade is done, then captures.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const [outDir, ...shots] = process.argv.slice(2);
const PORT = 9333;
const profile = resolve(".verify/edge-cdp");
mkdirSync(outDir, { recursive: true });

const edge = spawn(
  EDGE,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    ...(process.env.CDP_EXTRA_FLAGS
      ? process.env.CDP_EXTRA_FLAGS.split(" ")
      : []),
    "about:blank",
  ],
  { stdio: "ignore" },
);

async function target() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (
        await fetch(`http://127.0.0.1:${PORT}/json/list`)
      ).json();
      const page = list.find((t) => t.type === "page");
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
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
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

const READY = `(() => {
  const main = document.querySelector('[data-atlas]');
  if (!main) return 'no-scene';
  const fade = main.parentElement;
  if (fade && getComputedStyle(fade).opacity !== '1') return 'fading';
  const imgs = [...document.querySelectorAll('[data-atlas-world] img, [data-atlas-frame] img')];
  if (imgs.length < 20) return 'world-loading';
  const waiting = imgs.filter((i) => !i.complete || i.naturalWidth === 0).length;
  if (waiting) return 'images ' + waiting;
  if (document.querySelector('[data-layer="emblem"]')) return 'emblems';
  return 'ready';
})()`;

const report = [];
for (const spec of shots) {
  // name:WxH[:query], with "~" for "=" in the query (cmd splits arguments on "=").
  const [name, size, rawQuery = ""] = spec.split(":");
  const query = rawQuery.replaceAll("~", "=");
  const [width, height] = size.split("x").map(Number);
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", {
    url: `http://localhost:4173/atlas${query ? "?" + query : ""}`,
  });
  let state = "";
  for (let i = 0; i < 80; i++) {
    await sleep(250);
    state = await evaluate(READY);
    if (state === "ready") break;
  }
  // Let the 300 ms layer fades and the 1.8 s arrival settle finish, measured from navigation.
  await sleep(2600);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(
    join(outDir, `${name}.png`),
    Buffer.from(shot.result.data, "base64"),
  );
  const info = await evaluate(
    `JSON.stringify({ inner: [innerWidth, innerHeight], stage: (({ width, height }) => [width, height])(document.querySelector('[data-atlas-stage]').getBoundingClientRect()), dock: (({ width, height }) => [width, height])(document.querySelector('[data-atlas-dock]').getBoundingClientRect()), canvas: (() => { const c = document.querySelector('[data-sea-canvas]'); return c ? [c.width, c.height, getComputedStyle(c).opacity] : null })(), seaMode: document.querySelector('[data-sea]')?.getAttribute('data-sea'), imgs: document.querySelectorAll('[data-atlas-world] img').length, animated: document.querySelectorAll('[data-atlas-world] [class*="animate-"]').length, nodes: document.querySelectorAll('[data-atlas] *').length, h1: document.querySelectorAll('h1').length, cam: getComputedStyle(document.querySelector('[data-atlas-stage]')).getPropertyValue('--cam-s') })`,
  );
  report.push(`${name} ${width}x${height} ${query} state=${state} ${info}`);
}
ws.close();
edge.kill();
await sleep(1500);
rmSync(profile, { recursive: true, force: true });
console.log(report.join("\n"));
