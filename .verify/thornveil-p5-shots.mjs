// Thornveil Phase 5 review shots at 1366×768 from the app build (same method as thornveil-shots.mjs):
// the kingdom, the keeper, each destination opened and in progress, the restored kingdom and the
// finale. Also records which Thornveil audio files the page loaded and a hub frame-time sample.
// node .verify/thornveil-p5-shots.mjs   (after `npm run build`)
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, ".verify", "thornveil-shots", "phase5");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const W = 1366;
const H = 768;
const URL_REALM = "http://127.0.0.1:4189/realm/thornveil-conservatory";
mkdirSync(OUT, { recursive: true });

// Which habitats suit each creature (a copy of science.ts, for choosing in the shot only).
const SUITS = {
  fish: ["water"],
  bird: ["treetop"],
  frog: ["water", "meadow"],
  "polar-bear": ["ice"],
  penguin: ["ice"],
  bee: ["meadow"],
  rabbit: ["burrow", "meadow"],
  duck: ["water"],
  owl: ["treetop"],
  camel: ["dune"],
  seal: ["water", "ice"],
  squirrel: ["treetop"],
  heron: ["water"],
  ant: ["burrow", "meadow"],
};

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".png": "image/png",
  ".webp": "image/webp",
};
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(DIST, path);
  const target =
    existsSync(file) && extname(path) ? file : join(DIST, "index.html");
  try {
    res.writeHead(200, {
      "content-type": TYPES[extname(target)] ?? "application/octet-stream",
    });
    res.end(readFileSync(target));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(4189, "127.0.0.1", r));

const profile = join(ROOT, ".verify", "edge-thornveil-p5");
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    "--remote-debugging-port=9353",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--autoplay-policy=no-user-gesture-required",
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
  server.close();
  setTimeout(() => {
    rmSync(profile, { recursive: true, force: true });
    process.exit(code);
  }, 1500);
};
setTimeout(() => {
  console.log("WATCHDOG");
  finish(3);
}, 5 * 60_000).unref();

try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (
        await (await fetch("http://127.0.0.1:9353/json/list")).json()
      ).find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
  if (!url) throw new Error("no DevTools URL");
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
      errors.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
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
  const shots = [];
  const shoot = async (name, note = "") => {
    const shot = await send("Page.captureScreenshot", {
      format: "png",
      clip: { x: 0, y: 0, width: W, height: H, scale: 1 },
    });
    const file = join(OUT, `${name}-${String(W)}x${String(H)}.png`);
    writeFileSync(file, Buffer.from(shot.result.data, "base64"));
    shots.push({ name, file, note });
  };
  const key = async (k) => {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code: k });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k });
  };
  const waitFor = async (expr, ms = 8000) => {
    for (let t = 0; t < ms; t += 100) {
      if (await ev(expr)) return true;
      await sleep(100);
    }
    return false;
  };
  /** Loads the realm and skips the entrance with a key press (which also unlocks audio). */
  const enter = async (save) => {
    await send("Page.navigate", { url: "http://127.0.0.1:4189/no-such-page" });
    await sleep(600);
    await ev(
      `localStorage.clear(), ${save ? `localStorage.setItem('nevermore-progress', ${JSON.stringify(JSON.stringify(save))})` : "null"}, true`,
    );
    await send("Page.navigate", { url: URL_REALM });
    await waitFor(`!!document.querySelector('[data-thornveil-entry]')`);
    await sleep(400);
    await key("Escape");
    await waitFor(`!document.querySelector('[data-realm-transition]')`);
    await sleep(2400);
  };
  const clickJs = (selector) =>
    ev(
      `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true })()`,
    );
  const backToKingdom = () =>
    ev(
      `(() => { const b = [...document.querySelectorAll('[data-activity-frame] button')].find((x) => x.textContent.includes('Back to the kingdom')); b?.click(); return !!b })()`,
    );

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });

  // Warm-up: the first capture of a page is slow in headless Edge.
  await enter(null);
  await send("Page.captureScreenshot", {
    format: "png",
    clip: { x: 0, y: 0, width: W, height: H, scale: 1 },
  });

  // 1. The kingdom on a first visit (the keeper's greeting is showing).
  await enter(null);
  await shoot(
    "p5-01-kingdom",
    "level 0, first visit: the keeper greets the child",
  );
  // Frame-time sample on the hub, 4 s.
  const frames = await ev(
    `new Promise((done) => { const t = []; let last = performance.now(); const end = last + 4000; const tick = (now) => { t.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); else { t.sort((a, b) => a - b); const fps = (ms) => +(1000 / ms).toFixed(1); done({ frames: t.length, medianFps: fps(t[Math.floor(t.length / 2)]), p5Fps: fps(t[Math.floor(t.length * 0.95)]) }) } }; requestAnimationFrame(tick) })`,
  );
  await sleep(1500);
  const wavs = () =>
    ev(
      `JSON.stringify(performance.getEntriesByType('resource').map((e) => e.name).filter((n) => n.endsWith('.wav')).map((n) => n.replace(location.origin, '')))`,
    );
  const audio = await wavs();

  // 2. Keeper interaction: her button repeats the greeting and she reacts.
  await clickJs('[data-hotspot="character"]');
  await sleep(700);
  await shoot(
    "p5-02-keeper",
    "the keeper and Fennel, after pressing her button",
  );

  // 3–4. Each destination opened, then in progress.
  await clickJs('[data-hotspot="grow-the-moonflower"]');
  await waitFor(
    `!!document.querySelector('[data-activity-view="grow-the-moonflower"]')`,
  );
  await sleep(1200);
  await shoot(
    "p5-03-seed-vault-open",
    "Grow the Moonflower at the Ancient Seed Vault, round 1 (soil)",
  );
  await ev(
    `(() => { const b = [...document.querySelectorAll('[data-choice]')].find((x) => x.dataset.choice !== 'rich-soil'); b?.click(); return !!b })()`,
  );
  await sleep(450);
  await shoot(
    "p5-04-seed-vault-in-progress",
    'a ground that does not suit: wandering roots, a kind "hmm", the reason',
  );
  await sleep(1400);
  await clickJs('[data-choice="rich-soil"]');
  await sleep(500);
  await shoot("p5-05-seed-vault-sprout", "rich soil: the seed sprouts");
  await sleep(2200);
  await backToKingdom();
  await sleep(1200);

  await clickJs('[data-hotspot="perfect-habitat"]');
  await waitFor(
    `!!document.querySelector('[data-activity-view="perfect-habitat"]')`,
  );
  await sleep(1200);
  await shoot(
    "p5-06-pond-open",
    "The Perfect Habitat at the Whispering Pond: rustling leaves and the domes",
  );
  await clickJs("[data-leaf]");
  await sleep(300);
  const animal = await ev(
    `document.querySelector('[data-stone-animal]')?.dataset.stoneAnimal ?? null`,
  );
  const domes = await ev(
    `[...document.querySelectorAll('[data-dome]')].map((d) => d.dataset.dome)`,
  );
  const fit = domes?.find((d) => (SUITS[animal] ?? []).includes(d));
  const miss = domes?.find((d) => !(SUITS[animal] ?? []).includes(d));
  if (miss) await clickJs(`[data-dome="${miss}"]`);
  await sleep(400);
  await shoot(
    "p5-07-pond-in-progress",
    `a creature on the stepping stone (${String(animal)}) and a kind reason after a dome that does not suit`,
  );
  if (fit) await clickJs(`[data-dome="${fit}"]`);
  await sleep(500);
  await shoot(
    "p5-08-pond-settled",
    `the ${String(animal)} settled in a habitat that suits it`,
  );
  await backToKingdom();
  await sleep(1200);

  await clickJs('[data-hotspot="shadow-experiment"]');
  await waitFor(
    `!!document.querySelector('[data-activity-view="shadow-experiment"]')`,
  );
  await sleep(1200);
  await shoot(
    "p5-09-lab-open",
    "The Shadow Experiment in the Curious Plant Laboratory: lamp, rail, linen wall, dotted outline",
  );
  await clickJs("[data-check]");
  await sleep(200);
  await ev(
    `(() => { const v = document.querySelector('[data-activity-view="shadow-experiment"]'); const c = v.dataset.compare; v.dispatchEvent(new KeyboardEvent('keydown', { key: c === 'bigger' ? 'ArrowRight' : 'ArrowLeft', bubbles: true })); return c })()`,
  );
  await sleep(400);
  await shoot(
    "p5-10-lab-in-progress",
    'after "Check the shadow" and one slide: the live shadow and the kind "Almost!" line',
  );
  await backToKingdom();
  await sleep(1500);

  // 5. The restored kingdom and the finale (all three recorded; the entrance already seen).
  const saved = JSON.parse(
    await ev(`localStorage.getItem('nevermore-progress')`),
  );
  saved.state.realms["thornveil-conservatory"].challengesCompleted = [
    "grow-the-moonflower",
    "perfect-habitat",
    "shadow-experiment",
  ];
  saved.state.activity["thornveil-conservatory"].finaleSeen = true;
  await enter(saved);
  await shoot(
    "p5-11-restored-kingdom",
    "level 3: the moonflower open, creatures at the pond, the lab lamp lit, fireflies",
  );
  await ev(
    `(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Watch the finale again')); b?.click(); return !!b })()`,
  );
  await sleep(2400);
  await shoot(
    "p5-12-finale-bloom",
    "finale about 2.4 s: the moonflower opens petal by petal",
  );
  await sleep(3000);
  await shoot(
    "p5-13-finale-butterflies",
    'finale about 5.4 s: butterflies rise in a spiral; "Thank you, little scientist!"',
  );
  // How long the finale really runs in the browser (FinaleLayer caps it at 8 s).
  const finaleStart = Date.now() - 5400;
  let finaleMs = null;
  for (let t = 0; t < 20000; t += 200) {
    if (!(await ev(`!!document.querySelector('[data-thornveil-finale]')`))) {
      finaleMs = Date.now() - finaleStart;
      break;
    }
    await sleep(200);
  }
  await sleep(1500);
  await shoot(
    "p5-14-after-finale",
    "after the finale: the restored kingdom again",
  );

  // For comparison: what the Clockwork Crypt loads in the same browser.
  await send("Page.navigate", {
    url: "http://127.0.0.1:4189/realm/clockwork-crypt",
  });
  await sleep(1500);
  await key("Escape");
  await sleep(3000);
  const cryptAudio = await wavs();
  const audioState = await ev(
    `JSON.stringify({ ctx: typeof AudioContext, canWav: document.createElement('audio').canPlayType('audio/wav') })`,
  );

  const info = {
    shots,
    frames,
    finaleMs,
    audioLoaded: JSON.parse(audio ?? "[]"),
    cryptAudioLoaded: JSON.parse(cryptAudio ?? "[]"),
    audioState: JSON.parse(audioState ?? "{}"),
    errors,
  };
  writeFileSync(
    join(OUT, "p5-shots.json"),
    `${JSON.stringify(info, null, 2)}\n`,
  );
  console.log(JSON.stringify(info, null, 2));
  finish(0);
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  finish(1);
}
