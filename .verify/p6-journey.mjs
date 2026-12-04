// Phase 6 browser journey: the real Peculiar Atelier in headless Edge at 1366×768.
// node .verify/p6-journey.mjs <baseUrl>
// Drives the app through its real buttons (DevTools Runtime.evaluate clicks), from a clean save:
// PA1 first entry over the real hub, the hub, the keeper, each activity in progress, completion
// and restoration, the finale, and a repeat entry. Animations are frozen at each capture (Web
// Animations paused and Framer Motion frames held) so every still shows the requested moment.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const BASE = process.argv[2] ?? "http://localhost:4173";
const OUT = join(ROOT, ".verify", "atelier-shots", "phase6");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(OUT, { recursive: true });

const port = 9391;
const profile = join(ROOT, ".verify", "edge-p6-journey");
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
}, 8 * 60_000).unref();

// Installed before any app code: a freeze switch (window.__freeze/__thaw) and a frame-time log.
const PAGE_SCRIPT = `(() => {
  const raf = window.requestAnimationFrame.bind(window);
  const held = [];
  const d = window.__j = { frozen: false, frames: [] };
  window.requestAnimationFrame = (cb) => {
    if (d.frozen) { held.push(cb); return 0; }
    return raf((ts) => { if (d.frozen) { held.push(cb); return; } d.frames.push(performance.now()); cb(ts); });
  };
  window.__freeze = () => { d.frozen = true; for (const a of document.getAnimations()) a.pause(); };
  window.__thaw = () => { d.frozen = false; for (const a of document.getAnimations()) a.play(); const cbs = held.splice(0); for (const cb of cbs) raf(cb); };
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

  // Freezing holds Framer Motion's frames and pauses CSS animations, which delays a running
  // entrance; the entrance shots are therefore captured live.
  const shot = async (name, freeze = true) => {
    if (!freeze) {
      const s = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: 0, y: 0, width: 1366, height: 768, scale: 1 },
      });
      writeFileSync(
        join(OUT, `${name}.png`),
        Buffer.from(s.result.data, "base64"),
      );
      return;
    }
    await ev(`window.__freeze()`);
    await sleep(120);
    const s = await send("Page.captureScreenshot", {
      format: "png",
      clip: { x: 0, y: 0, width: 1366, height: 768, scale: 1 },
    });
    writeFileSync(
      join(OUT, `${name}.png`),
      Buffer.from(s.result.data, "base64"),
    );
    await ev(`window.__thaw()`);
  };
  const click = (sel) =>
    ev(
      `(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.click(); return true })()`,
    );
  const waitFor = async (expr, ms = 8000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (await ev(expr)) return true;
      await sleep(50);
    }
    return false;
  };
  const log = [];
  const note = async (name) =>
    log.push({
      name,
      state: JSON.parse(
        await ev(
          `JSON.stringify({ entry: document.querySelector('[data-atelier-entry]')?.getAttribute('data-atelier-entry') ?? null, level: document.querySelector('[data-atelier-env]')?.getAttribute('data-level') ?? null, view: document.querySelector('[data-activity-view]')?.getAttribute('data-activity-view') ?? null, finale: !!document.querySelector('[data-atelier-finale]'), placeholder: !!document.querySelector('[data-realm-placeholder]'), lanterns: document.querySelector('[data-lanterns] .sr-only')?.textContent ?? null, speech: document.querySelector('[data-speech-bubble], [data-bubble]')?.textContent ?? null })`,
        ),
      ),
    });

  // A clean save.
  await send("Page.navigate", { url: `${BASE}/no-such-page` });
  await sleep(1200);
  await ev(`localStorage.clear()`);

  // 1. PA1 first entry over the real hub: the brushes, then the doorway opening onto the workshop.
  await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
  await waitFor(`!!document.querySelector('[data-atelier-entry]')`);
  const t0 = Date.now();
  await sleep(Math.max(0, 2500 - (Date.now() - t0)));
  await shot("01-pa1-first-entry-brushes", false);
  await note("01-pa1-first-entry-brushes");
  await sleep(Math.max(0, 5850 - (Date.now() - t0)));
  await shot("02-pa1-doorway-opens-onto-hub", false);
  await note("02-pa1-doorway-opens-onto-hub");
  await waitFor(`!document.querySelector('[data-atelier-entry]')`, 6000);
  // 2. Keeper interaction: the greeting bubble on a first visit.
  await sleep(600);
  await shot("03-keeper-greeting");
  await note("03-keeper-greeting");
  await sleep(4000);
  // 3. The complete hub at rest.
  await shot("04-hub");
  await note("04-hub");
  const frames = JSON.parse(
    await ev(`JSON.stringify(window.__j.frames.slice(-400))`),
  );

  // 4. The Impossible Invention in progress, then performing.
  await click('[data-tray="impossible-invention"]');
  await waitFor(
    `!!document.querySelector('[data-activity-view="impossible-invention"]')`,
  );
  await sleep(900);
  await click('[data-base-choice="barrel"]');
  for (const [p, s] of [
    ["balloon", "top"],
    ["propeller", "left"],
    ["wings", "right"],
    ["spring", "bottom"],
  ]) {
    await click(`[data-part-choice="${p}"]`);
    await click(`[data-snap="${s}"]`);
  }
  await sleep(300);
  await shot("05-invention-building");
  await note("05-invention-building");
  await click("[data-lever]");
  await sleep(1400);
  await shot("06-invention-performing");
  await note("06-invention-performing");
  // Finish the activity through its own buttons.
  for (let round = 0; round < 4; round++) {
    await waitFor(
      `document.querySelector('[data-activity-view]')?.getAttribute('data-phase') !== 'performing'`,
      5000,
    );
    if (round > 0) {
      await click('[data-base-choice="barrel"]');
      for (const [p, s] of [
        ["balloon", "top"],
        ["propeller", "left"],
        ["wings", "right"],
        ["spring", "bottom"],
      ]) {
        await click(`[data-part-choice="${p}"]`);
        await click(`[data-snap="${s}"]`);
      }
      await click("[data-lever]");
    }
    await waitFor(`!!document.querySelector('[data-next]')`, 6000);
    if (round === 0) await click("[data-save]");
    await click("[data-next]");
    await sleep(1300);
  }
  await waitFor(`!document.querySelector('[data-activity-view]')`, 6000);
  await sleep(2200);
  await shot("07-invention-restored");
  await note("07-invention-restored");

  // 5. Design a Peculiar Creature in progress, waking; its completion wakes the workshop (finale).
  await click('[data-tray="peculiar-creature"]');
  await waitFor(
    `!!document.querySelector('[data-activity-view="peculiar-creature"]')`,
  );
  await sleep(900);
  // Tier slices vary; fall back to the first offered choice if a named one is not on offer.
  const pickRound = async (picks) => {
    for (const [carousel, option] of picks) {
      const ok = await click(
        `[data-carousel="${carousel}"] [data-option="${option}"]`,
      );
      if (!ok) await click(`[data-carousel="${carousel}"] [data-option]`);
    }
  };
  await pickRound([
    ["body", "cloud"],
    ["eyes", "three"],
  ]);
  await sleep(300);
  await shot("08-creature-designing");
  await note("08-creature-designing");
  await click("[data-creature-next]");
  for (const picks of [
    [
      ["ears", "bunny"],
      ["wings", "butterfly"],
      ["tail", "fluffy"],
    ],
    [
      ["colour", "lavender"],
      ["decoration", "hat"],
    ],
  ]) {
    await sleep(1400);
    // Tier slices vary; fall back to the first offered choice if a named one is not on offer.
    for (const [carousel, option] of picks) {
      const ok = await click(
        `[data-carousel="${carousel}"] [data-option="${option}"]`,
      );
      if (!ok) await click(`[data-carousel="${carousel}"] [data-option]`);
    }
    await click("[data-creature-next]");
  }
  await sleep(1400);
  await click('[data-carousel="name"] [data-option]');
  await click("[data-creature-next]");
  await sleep(1200);
  await shot("09-creature-awake");
  await note("09-creature-awake");
  await click("[data-send-off]");
  // The reveal, then the finale.
  await waitFor(`!!document.querySelector('[data-atelier-finale]')`, 8000);
  const f0 = Date.now();
  await sleep(Math.max(0, 3300 - (Date.now() - f0)));
  await shot("10-finale-assembling");
  await note("10-finale-assembling");
  await sleep(Math.max(0, 6800 - (Date.now() - f0)));
  await shot("11-finale-hat-toss");
  await note("11-finale-hat-toss");
  await waitFor(`!document.querySelector('[data-atelier-finale]')`, 8000);
  await sleep(1500);
  await shot("12-restored-awake-level2");
  await note("12-restored-awake-level2");

  // 6. The Colour Alchemy in progress, then the fully restored workshop (level 3).
  await click('[data-tray="colour-alchemy"]');
  await waitFor(
    `!!document.querySelector('[data-activity-view="colour-alchemy"]')`,
  );
  await sleep(900);
  const playRound = async (shotName) => {
    const req = await ev(
      `document.querySelector('[data-activity-view]')?.getAttribute('data-request') ?? ''`,
    );
    const recipes = {
      green: ["yellow", "blue"],
      orange: ["red", "yellow"],
      purple: ["red", "blue"],
      pink: ["red", "white"],
      "light-blue": ["blue", "white"],
      cream: ["yellow", "white"],
      peach: ["red", "yellow", "white"],
      mint: ["yellow", "blue", "white"],
      "deep-orange": ["red", "yellow", "midnight"],
      "deep-green": ["yellow", "blue", "midnight"],
      "deep-purple": ["red", "blue", "midnight"],
    };
    const colour = Object.keys(recipes)
      .sort((a, b) => b.length - a.length)
      .find((c) => req.startsWith(`${c}-`));
    const part = colour ? req.slice(colour.length + 1) : "balloon";
    for (const b of colour ? recipes[colour] : ["red", "yellow"]) {
      await click(`[data-bottle="${b}"]`);
      await waitFor(
        `document.querySelector('[data-activity-view]')?.getAttribute('data-swirling') === 'false'`,
        4000,
      );
    }
    if (shotName) {
      await shot(shotName);
      await note(shotName);
    }
    await click(`[data-paint="${part}"]`);
    await sleep(2200);
  };
  await playRound("13-alchemy-mixing");
  for (let round = 1; round < 4; round++) await playRound(null);
  await waitFor(`!document.querySelector('[data-activity-view]')`, 6000);
  await sleep(2200);
  await shot("14-restored-level3");
  await note("14-restored-level3");

  // 7. A repeat entry: "The invention activates" over the real hub.
  await send("Page.navigate", { url: `${BASE}/atlas` });
  await sleep(1500);
  await send("Page.navigate", { url: `${BASE}/realm/peculiar-atelier` });
  await waitFor(`!!document.querySelector('[data-atelier-entry]')`);
  const r0 = Date.now();
  await sleep(Math.max(0, 1450 - (Date.now() - r0)));
  await shot("15-repeat-entry-shutter-lifting", false);
  await note("15-repeat-entry-shutter-lifting");

  const deltas = frames
    .slice(1)
    .map((t, i) => t - frames[i])
    .sort((a, b) => a - b);
  const pct = (p) =>
    deltas[Math.min(deltas.length - 1, Math.floor(p * deltas.length))] ?? 0;
  const report = {
    base: BASE,
    log,
    hubFrames: {
      frames: deltas.length,
      medianFps: +(1000 / pct(0.5)).toFixed(1),
      slowest5pctFps: +(1000 / pct(0.95)).toFixed(1),
    },
    creations: JSON.parse(
      await ev(
        `JSON.stringify(JSON.parse(localStorage.getItem('nevermore-progress') || '{}').state?.creations ?? [])`,
      ),
    ),
    errors,
  };
  writeFileSync(
    join(OUT, "journey.json"),
    `${JSON.stringify(report, null, 1)}\n`,
  );
  console.log(JSON.stringify(report));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
