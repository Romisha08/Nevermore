// PA1 review stills that show exactly the requested moment. node .verify/pa1-stills.mjs <baseUrl> <label>
// Live screenshots of running animations in headless Edge do not reliably show the frame at the
// requested time. So each run freezes the page itself at its target time, inside the animation
// frame: every Web Animation is paused and Framer Motion's next frames are held back (its frame
// loop takes requestAnimationFrame from the wrapper installed below, before any app code runs).
// The screenshot is taken after that. One clean first entry per still; no saved progress.
// It also records, frame by frame, when the camera starts to travel (5.2 s), the veil's lowest
// opacity before 5.2 s (must stay 1), and when the entrance ends (6.5 s).
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const BASE = process.argv[2];
const LABEL = process.argv[3];
const OUT = join(ROOT, ".verify", "atelier-shots", "stills", LABEL);
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const TIMES = process.argv[4]
  ? process.argv[4].split(",").map(Number)
  : [0, 500, 1500, 2500, 3500, 4500, 5200, 5800, 6500];
mkdirSync(OUT, { recursive: true });

const port = LABEL === "dev" ? 9381 : 9382;
const profile = join(ROOT, ".verify", `edge-stills-${LABEL}`);
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--screen-info={0,0 3840x2160}",
    "about:blank",
  ],
  { stdio: "ignore" },
);
let ws;
const finish = (code) => {
  try {
    ws?.close();
  } catch {
    /* closed */
  }
  spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], {
    stdio: "ignore",
  });
  setTimeout(() => {
    rmSync(profile, { recursive: true, force: true });
    process.exit(code);
  }, 1500);
};
setTimeout(() => {
  console.log("WATCHDOG");
  finish(3);
}, 6 * 60_000).unref();

const PAGE_SCRIPT = `(() => {
  const target = Number(sessionStorage.getItem('__target') ?? 'NaN');
  const d = window.__r = { t0: null, target, frozen: false, frozenAt: null, cameraAt: null, endAt: null, veilMinBefore5200: 1, frames: 0 };
  new MutationObserver(() => {
    const e = document.querySelector('[data-atelier-entry]');
    if (d.t0 === null && e) d.t0 = performance.now();
    if (d.t0 !== null && d.endAt === null && !e) d.endAt = Math.round(performance.now() - d.t0);
  }).observe(document, { childList: true, subtree: true });
  const raf = window.requestAnimationFrame.bind(window);
  const held = [];
  // Timers stop with the picture: a callback due after the freeze never runs, so captions,
  // sounds and the 6.5 s end cannot move on (or unmount the entrance) before the capture.
  const st = window.setTimeout.bind(window);
  window.setTimeout = (fn, ms, ...args) => st(() => { if (!d.frozen && typeof fn === 'function') fn(...args); }, ms);
  const observe = (t) => {
    const cam = document.querySelector('[data-atelier-camera]');
    const veil = document.querySelector('[data-atelier-veil]');
    if (cam && d.cameraAt === null && getComputedStyle(cam).transform !== 'none') d.cameraAt = Math.round(t);
    if (veil && t < 5200) d.veilMinBefore5200 = Math.min(d.veilMinBefore5200, +getComputedStyle(veil).opacity);
  };
  window.requestAnimationFrame = (cb) => {
    if (d.frozen) { held.push(cb); return 0; }
    return raf((ts) => {
      if (!d.frozen && d.t0 !== null && d.endAt === null) {
        const t = performance.now() - d.t0;
        d.frames += 1;
        observe(t);
        if (t >= target) {
          d.frozen = true;
          d.frozenAt = Math.round(t);
          for (const a of document.getAnimations()) a.pause();
        }
      }
      if (d.frozen) { held.push(cb); return; }
      cb(ts);
    });
  };
})()`;

try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (
        await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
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
  const errors = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    } else if (m.method === "Runtime.exceptionThrown")
      errors.push(
        m.params.exceptionDetails?.exception?.description ??
          m.params.exceptionDetails?.text,
      );
    else if (
      m.method === "Runtime.consoleAPICalled" &&
      m.params.type === "error"
    )
      errors.push(
        m.params.args
          .map((a) => a.value ?? a.description)
          .join(" ")
          .slice(0, 300),
      );
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const id = ++seq;
      pending.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) =>
    (
      await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      })
    ).result?.result?.value;
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: PAGE_SCRIPT });

  // A warm-up visit, so a cold dev server's first module compile is not inside a measured run.
  await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
  await sleep(9000);

  const run = async (target, seen) => {
    await send("Page.navigate", { url: `${BASE}/no-such-page` });
    await sleep(1200);
    await ev(
      `localStorage.clear(); sessionStorage.setItem('__target', '${target}')`,
    );
    if (seen)
      await ev(
        `localStorage.setItem('nevermore-progress', JSON.stringify({ state: { entranceSeen: { 'peculiar-atelier': true } }, version: 0 }))`,
      );
    await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
    // Wait until the page has frozen itself (or the entrance has already ended).
    for (let i = 0; i < 1000; i++) {
      if (
        await ev(
          `!!window.__r && (window.__r.frozen || window.__r.endAt !== null)`,
        )
      )
        break;
      await sleep(10);
    }
    await sleep(150);
  };
  const capture = async (name) => {
    const shot = await send("Page.captureScreenshot", {
      format: "png",
      clip: { x: 0, y: 0, width: 1366, height: 768, scale: 1 },
    });
    writeFileSync(
      join(OUT, `${name}.png`),
      Buffer.from(shot.result.data, "base64"),
    );
  };
  const state = async () =>
    JSON.parse(
      await ev(
        `JSON.stringify({ ...window.__r, entry: document.querySelector('[data-atelier-entry]')?.getAttribute('data-atelier-entry') ?? null, caption: document.querySelector('[data-atelier-caption]')?.textContent ?? null, placeholderCovered: !!document.querySelector('[data-realm-transition]'), veilNow: (() => { const v = document.querySelector('[data-atelier-veil]'); return v ? +getComputedStyle(v).opacity : null })(), cameraOpacity: (() => { const c = document.querySelector('[data-atelier-camera]'); return c ? +getComputedStyle(c).opacity : null })(), cameraAnims: (() => { const c = document.querySelector('[data-atelier-camera]'); return c ? c.getAnimations().map((a) => [a.effect?.getKeyframes?.().map((k) => Object.keys(k).filter((x) => !['offset','easing','composite','computedOffset'].includes(x)).join('+')).join('|'), Math.round(a.currentTime ?? -1), a.playState]) : null })(), brushes: document.querySelectorAll('[data-atelier-brush]').length })`,
      ),
    );

  const results = [];
  for (const at of TIMES) {
    await run(at, false);
    await capture(`t${String(at).padStart(4, "0")}`);
    results.push({ at, ...(await state()) });
  }
  // One unfrozen run to the end, for the timing log over the whole entrance.
  await run(99999, false);
  await sleep(8000);
  const whole = await state();
  // The repeat-entry transition with the corrected shutter, frozen at 0.7 s.
  await run(700, true);
  await capture("repeat-0700");
  const repeat = await state();

  const report = {
    base: BASE,
    results,
    whole: {
      cameraAt: whole.cameraAt,
      endAt: whole.endAt,
      veilMinBefore5200: whole.veilMinBefore5200,
      frames: whole.frames,
    },
    repeat: { entry: repeat.entry, frozenAt: repeat.frozenAt },
    errors,
  };
  writeFileSync(
    join(OUT, "stills.json"),
    `${JSON.stringify(report, null, 1)}\n`,
  );
  console.log(JSON.stringify(report));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
