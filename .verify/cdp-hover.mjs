// Hover-for-details / click-to-enter check in headless Edge (DevTools protocol, Node built-ins only).
// node .verify/cdp-hover.mjs <outDir>
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const [outDir] = process.argv.slice(2);
const PORT = 9336;
const BASE = "http://localhost:4173";
const IDS = [
  "whispering-wilds",
  "midnight-athenaeum",
  "clockwork-crypt",
  "thornveil-conservatory",
  "peculiar-atelier",
  "hollow-hearth",
];
const profile = resolve(".verify/edge-cdp-hover");
mkdirSync(outDir, { recursive: true });
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const out = [];
const fail = [];
const check = (ok, msg) => {
  out.push(`${ok ? "PASS" : "FAIL"}  ${msg}`);
  if (!ok) fail.push(msg);
};
let ws;
try {
  let url;
  for (let i = 0; i < 60 && !url; i++) {
    try {
      url = (
        await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
      ).find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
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
  const ev = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result
      ?.result?.value;
  const shot = async (f) =>
    writeFileSync(
      join(outDir, f),
      Buffer.from(
        (await send("Page.captureScreenshot", { format: "png" })).result.data,
        "base64",
      ),
    );
  const centre = (id) =>
    ev(
      `(() => { const r = document.querySelector('[data-marker="${id}"] button').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`,
    );
  const panel = () =>
    ev(
      `(() => { const p = document.getElementById('atlas-panel'); return p ? { id: p.dataset.kingdomPanel, status: p.querySelector('[data-panel-status]')?.textContent, skills: p.querySelector('[data-panel-skills]')?.textContent, buttons: [...p.querySelectorAll('button')].map((b) => b.textContent) } : null })()`,
    );
  const lit = (id) =>
    ev(`!!document.querySelector('[data-kingdom="${id}"][data-lit="shown"]')`);
  const path = () => ev("location.pathname");
  const visitedSet = () =>
    ev(
      `Object.entries(JSON.parse(localStorage.getItem('nevermore-progress') ?? '{}')?.state?.realms ?? {}).filter(([, r]) => r.visited).map(([k]) => k)`,
    );
  const waitReady = async () => {
    for (let i = 0; i < 60; i++) {
      await sleep(250);
      if (
        await ev(
          `(() => { const imgs = [...document.querySelectorAll('[data-atlas-world] img')]; return imgs.length > 40 && imgs.every((i) => i.complete && i.naturalWidth > 0) && !document.querySelector('[data-layer="emblem"]') })()`,
        )
      )
        break;
    }
    await sleep(2400);
  };
  const load = async (fresh) => {
    if (fresh) {
      await send("Page.navigate", { url: `${BASE}/atlas` });
      await sleep(600);
      await ev("localStorage.clear()");
    }
    await send("Page.navigate", { url: `${BASE}/atlas` });
    await waitReady();
  };
  const move = (x, y) =>
    send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  const click = async (x, y) => {
    for (const type of ["mousePressed", "mouseReleased"])
      await send("Input.dispatchMouseEvent", {
        type,
        x,
        y,
        button: "left",
        clickCount: 1,
      });
  };
  // Enter and Space only activate a button when the key event carries its character, as a real keyboard's does.
  const TEXT = { Enter: "\r", " ": " " };
  const key = async (k, code, vk) => {
    await send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: k,
      code,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
      ...(TEXT[k] ? { text: TEXT[k], unmodifiedText: TEXT[k] } : {}),
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: k,
      code,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
    });
  };

  for (const [w, h] of [
    [1920, 1080],
    [1280, 720],
  ]) {
    const tag = `${w}x${h}`;
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await load(true);
    await move(10, h - 10);
    await sleep(500);
    await shot(`${tag}-0-idle.png`);
    const fonts = await ev(
      `[...document.querySelectorAll('[data-lettering]')].map((l) => [l.dataset.lettering, getComputedStyle(l).fontFamily.split(',')[0], getComputedStyle(l).backgroundColor, getComputedStyle(l).borderTopWidth])`,
    );
    check(
      new Set(fonts.map((f) => f[1])).size === 6,
      `${tag}: six distinct lettering faces (${fonts.map((f) => f[1]).join(" | ")})`,
    );
    check(
      fonts.every((f) => f[2] === "rgba(0, 0, 0, 0)" && f[3] === "0px"),
      `${tag}: names have no background box or border`,
    );
    const owl = await ev(`!!document.querySelector('[data-frame="owl"]')`);
    const moonPx = await ev(
      `Math.round(document.querySelector('[data-frame="moon"]').getBoundingClientRect().width)`,
    );
    check(owl, `${tag}: owl perched on the moon (moon ${moonPx} px)`);

    for (const [i, id] of IDS.entries()) {
      const [x, y] = await centre(id);
      await move(x, y);
      await sleep(600);
      const p = await panel();
      const isLit = await lit(id);
      const lift = await ev(
        `getComputedStyle(document.querySelector('[data-kingdom="${id}"][data-lit] [data-island]')).transform`,
      );
      const filter = await ev(
        `getComputedStyle(document.querySelector('[data-kingdom="${id}"][data-lit] [data-layer="land"]')).filter`,
      );
      if (i === 0 || i === 2 || i === 5) await shot(`${tag}-hover-${id}.png`);
      check(
        p?.id === id && isLit,
        `${tag} ${id}: hover shows its details (${p?.status}; "${p?.skills}") and lifts it (${lift})`,
      );
      check(
        String(filter).includes("drop-shadow"),
        `${tag} ${id}: golden outline and shadow on hover`,
      );
      check(
        !p?.buttons.some((b) => /enter|explore/i.test(b)),
        `${tag} ${id}: no Enter or Explore button (buttons: ${p?.buttons.join(", ")})`,
      );
      await click(x, y);
      await sleep(1000);
      const after = await path();
      const v = await visitedSet();
      check(
        after === `/realm/${id}` && v.includes(id),
        `${tag} ${id}: one click enters it (${after}); visited: ${v.join(", ")}`,
      );
      await load(false);
    }
    const names = await ev(
      `[...document.querySelectorAll('[data-marker] button')].map((b) => b.getAttribute('aria-label'))`,
    );
    check(
      names.every((n) => n.endsWith(", visited")),
      `${tag}: all six show as visited after returning (${names.length})`,
    );
    await move(5, 5);

    // Hover away to the sea: details go after a short grace period; moving onto the panel keeps them.
    await load(true);
    const [cx, cy] = await centre("clockwork-crypt");
    await move(cx, cy);
    await sleep(400);
    const pr = await ev(
      `(() => { const r = document.getElementById('atlas-panel').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 20] })()`,
    );
    await move(pr[0], pr[1]);
    await sleep(900);
    check(
      (await panel())?.id === "clockwork-crypt",
      `${tag}: details stay while the pointer is on the panel`,
    );
    await move(w / 2 + 60, 8);
    await sleep(900);
    check(
      (await panel()) === null,
      `${tag}: details go when the pointer leaves both`,
    );
    check(
      (await visitedSet()).length === 0,
      `${tag}: hovering never marks a visit`,
    );

    // Keyboard: Tab past the castle to the first kingdom; Enter opens it.
    await ev("document.activeElement?.blur()");
    for (let t = 0; t < 12; t++) {
      await key("Tab", "Tab", 9);
      await sleep(80);
      if (await ev(`!!document.activeElement?.closest('[data-marker]')`)) break;
    }
    await sleep(400);
    const kp = await panel();
    if (w === 1280) await shot(`${tag}-keyboard-focus.png`);
    check(
      kp?.id === "whispering-wilds",
      `${tag}: keyboard focus shows the details (${kp?.id})`,
    );
    await key("Enter", "Enter", 13);
    await sleep(1000);
    check(
      (await path()) === "/realm/whispering-wilds",
      `${tag}: Enter on the focused kingdom opens it`,
    );
    // Space: Tab on to the second kingdom and press Space.
    await load(false);
    await ev("document.activeElement?.blur()");
    for (let t = 0; t < 12; t++) {
      await key("Tab", "Tab", 9);
      await sleep(80);
      if (
        await ev(
          `document.activeElement?.closest('[data-marker]')?.dataset.marker === 'midnight-athenaeum'`,
        )
      )
        break;
    }
    await sleep(400);
    check(
      (await panel())?.id === "midnight-athenaeum",
      `${tag}: Tab moves the details to the next kingdom`,
    );
    await key(" ", "Space", 32);
    await sleep(1000);
    check(
      (await path()) === "/realm/midnight-athenaeum",
      `${tag}: Space on the focused kingdom opens it`,
    );
  }

  // Touch phone: first tap peeks, second tap enters.
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 1,
  });
  const tap = async (x, y) => {
    await send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    await sleep(60);
    await send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  };
  await load(true);
  for (const [i, id] of IDS.entries()) {
    const [x, y] = await centre(id);
    await tap(x, y);
    await sleep(700);
    const p = await panel();
    if (i === 2) await shot("390x844-touch-first-tap.png");
    check(
      p?.id === id &&
        (await path()) === "/atlas" &&
        !(await visitedSet()).includes(id),
      `phone ${id}: first tap shows details, does not enter`,
    );
    await tap(x, y);
    await sleep(1100);
    check(
      (await path()) === `/realm/${id}` && (await visitedSet()).includes(id),
      `phone ${id}: second tap on it enters`,
    );
    await load(false);
  }
  // Dismiss: tap a kingdom, then Close; the next tap peeks again.
  await load(true);
  const [px, py] = await centre("hollow-hearth");
  await tap(px, py);
  await sleep(500);
  const close = await ev(
    `(() => { const b = [...document.querySelectorAll('#atlas-panel button')].find((x) => x.textContent === 'Close'); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`,
  );
  await tap(close[0], close[1]);
  await sleep(500);
  check((await panel()) === null, "phone: Close dismisses the details");
  await tap(px, py);
  await sleep(500);
  check(
    (await panel())?.id === "hollow-hearth" && (await path()) === "/atlas",
    "phone: after Close, a tap peeks again instead of entering",
  );
} finally {
  ws?.close();
  edge.kill();
  await sleep(1500);
  rmSync(profile, { recursive: true, force: true });
}
console.log(out.join("\n"));
console.log(fail.length ? `${fail.length} FAILED` : "ALL PASSED");
process.exitCode = fail.length ? 1 : 0;
