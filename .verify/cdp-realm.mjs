// Scratch: screenshots of a realm through the DevTools protocol (Node built-ins only).
// node .verify/cdp-realm.mjs <outDir> <realmId> <width>x<height>
// Captures: the entrance book mid-flight, the settled hub, and the hub with each activity book focused.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const [outDir, realm, size = "1366x768"] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const PORT = 9334;
const profile = resolve(".verify/edge-cdp-realm");
mkdirSync(outDir, { recursive: true });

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
      const list = await (
        await fetch(`http://127.0.0.1:${String(PORT)}/json/list`)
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
const shoot = async (name) => {
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(
    join(outDir, `${name}.png`),
    Buffer.from(shot.result.data, "base64"),
  );
};

await send("Emulation.setDeviceMetricsOverride", {
  width,
  height,
  deviceScaleFactor: 1,
  mobile: false,
});
await send("Page.navigate", { url: `http://localhost:4173/realm/${realm}` });
for (let i = 0; i < 80; i++) {
  await sleep(100);
  if (await evaluate(`!!document.querySelector('[data-realm="${realm}"]')`))
    break;
}
// The entrance book: a burst of frames from the moment it appears.
for (let i = 0; i < 40; i++) {
  if (await evaluate(`!!document.querySelector('[data-entrance-book]')`)) break;
  await sleep(30);
}
for (let f = 0; f < 6; f++) {
  await shoot(`${realm}-entrance-${String(f)}-${size}`);
  await sleep(180);
}
await sleep(3200);
await shoot(`${realm}-hub-${size}`);
const info = await evaluate(
  `JSON.stringify({ books: document.querySelectorAll('[data-ath-book]').length, plaques: [...document.querySelectorAll('[data-book-plaque]')].map((p) => [p.textContent, Math.round(p.getBoundingClientRect().width), Math.round(parseFloat(getComputedStyle(p).fontSize))]), hits: [...document.querySelectorAll('[data-kind="activity"]')].map((b) => Math.round(b.getBoundingClientRect().width)), animated: document.querySelectorAll('[data-realm-stage] [class*="animate-"]').length, nodes: document.querySelectorAll('[data-realm] *').length })`,
);
for (const id of ["letter-hunt", "words-come-alive", "broken-storybook"]) {
  await evaluate(`document.querySelector('[data-hotspot="${id}"]').focus()`);
  await sleep(450);
  await shoot(`${realm}-focus-${id}-${size}`);
}
ws.close();
edge.kill();
await sleep(1200);
rmSync(profile, { recursive: true, force: true });
writeFileSync(join(outDir, `${realm}-${size}.txt`), `${String(info)}\n`);
