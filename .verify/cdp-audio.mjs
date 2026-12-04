// Atlas audio playback check through the DevTools protocol (Node built-ins only).
// Loads the built app from vite preview, sends a real mouse click (a user gesture),
// then plays each Atlas sound two ways and reports what actually happened:
//   html: an <audio> element (play() resolves, currentTime advances)
//   webaudio: fetch + decodeAudioData + AudioBufferSourceNode (the path Howler uses)
// Also records that play() before the click is refused, so the gesture is what unlocks it.
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9334;
const profile = resolve(".verify/edge-cdp-audio");
const FILES = [
  "/audio/atlas/atlas-theme.wav",
  "/audio/atlas/sea-night.wav",
  "/audio/atlas/wind-chimes.wav",
  "/audio/sfx/ui/realm-select.wav",
  "/audio/sfx/ui/realm-enter.wav",
];

const edge = spawn(
  EDGE,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "about:blank",
  ],
  { stdio: "ignore" },
);
let ws;
try {
  let url;
  for (let i = 0; i < 60 && !url; i++) {
    try {
      const list = await (
        await fetch(`http://127.0.0.1:${PORT}/json/list`)
      ).json();
      url = list.find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
  if (!url) throw new Error("Edge did not start");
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
  const evaluate = async (expression, awaitPromise = false) => {
    const res = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise,
    });
    return (
      res.result?.result?.value ??
      res.result?.exceptionDetails?.exception?.description
    );
  };

  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: "http://localhost:4173/atlas" });
  await sleep(4000);

  const files = JSON.stringify(FILES);
  // Before any gesture: does the browser refuse to start sound?
  const beforeGesture = await evaluate(
    `(async () => {
    const a = new Audio(${files}[0]);
    try { await a.play(); a.pause(); return 'allowed without a gesture'; } catch (e) { return 'refused: ' + e.name; }
  })()`,
    true,
  );

  await evaluate(`window.__audio = { clicked: false, html: {}, webaudio: {} };
    window.addEventListener('pointerdown', () => {
      window.__audio.clicked = true;
      const ctx = new AudioContext();
      window.__audio.ctx = ctx;
      for (const f of ${files}) {
        const a = new Audio(f); a.volume = 0.2;
        window.__audio.html[f] = { el: a, play: 'pending' };
        a.play().then(() => { window.__audio.html[f].play = 'resolved' }, (e) => { window.__audio.html[f].play = 'rejected ' + e.name });
        fetch(f).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer() })
          .then((b) => ctx.decodeAudioData(b))
          .then((buf) => {
            const src = ctx.createBufferSource(); const g = ctx.createGain(); g.gain.value = 0.2;
            src.buffer = buf; src.connect(g).connect(ctx.destination);
            const at = ctx.currentTime; src.start();
            window.__audio.webaudio[f] = { duration: buf.duration, rate: buf.sampleRate, channels: buf.numberOfChannels, startedAt: at };
          })
          .catch((e) => { window.__audio.webaudio[f] = { error: String(e) } });
      }
    }, { once: true, capture: true });
    'ready'`);

  // A real click: the browser counts this as user activation.
  for (const type of ["mousePressed", "mouseReleased"]) {
    await send("Input.dispatchMouseEvent", {
      type,
      x: 640,
      y: 360,
      button: "left",
      clickCount: 1,
    });
  }
  await sleep(2500);

  const result = JSON.parse(
    await evaluate(`JSON.stringify({
    clicked: window.__audio.clicked,
    ctxState: window.__audio.ctx && window.__audio.ctx.state,
    ctxTime: window.__audio.ctx && window.__audio.ctx.currentTime,
    html: Object.fromEntries(Object.entries(window.__audio.html).map(([f, v]) => [f, { play: v.play, paused: v.el.paused, currentTime: v.el.currentTime, duration: v.el.duration, error: v.el.error && v.el.error.code }])),
    webaudio: window.__audio.webaudio,
  })`),
  );

  console.log("before gesture:", beforeGesture);
  console.log(
    "click registered:",
    result.clicked,
    "| AudioContext",
    result.ctxState,
    "time",
    result.ctxTime?.toFixed(3) + " s",
  );
  let ok = result.clicked && result.ctxState === "running";
  for (const f of FILES) {
    const h = result.html[f] ?? {};
    const w = result.webaudio[f] ?? {};
    const htmlOk = h.play === "resolved" && !h.paused && h.currentTime > 0.5;
    const waOk =
      !w.error && w.duration > 0 && result.ctxTime - w.startedAt > 0.5;
    // A one-shot shorter than the wait has finished: count it as played if it reached the end.
    const oneShotDone =
      h.play === "resolved" &&
      h.duration < 2 &&
      (h.currentTime >= h.duration - 0.05 || h.paused);
    const played = htmlOk || oneShotDone;
    if (!played || !waOk) ok = false;
    console.log(`${played && waOk ? "PLAYED" : "FAIL  "} ${f}`);
    console.log(
      `        html: play()=${h.play} paused=${h.paused} currentTime=${h.currentTime?.toFixed(3)}s of ${h.duration?.toFixed(3)}s${h.error ? " error " + h.error : ""}`,
    );
    console.log(
      `        webaudio: ${w.error ? "error " + w.error : `decoded ${w.duration?.toFixed(3)}s ${w.rate} Hz ${w.channels} ch, source started ${(result.ctxTime - w.startedAt).toFixed(3)}s ago on a running context`}`,
    );
  }
  process.exitCode = ok ? 0 : 1;
} finally {
  ws?.close();
  edge.kill();
  await sleep(1500);
  rmSync(profile, { recursive: true, force: true });
}
