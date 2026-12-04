// Pixel comparison of two hub screenshots (task 4.2 budget fix). Scratch, not shipped.
// node .verify/crypt-diff.mjs <before.png> <after.png> <diff-out.png>   (paths inside .verify/crypt-stills/hub/)
// Reports changed pixels (any channel off by more than 2), the largest channel difference, the
// mean absolute difference and the box around the changes, and writes a ×8 amplified diff image.
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const ROOT = resolve(import.meta.dirname, "..");
const DIR = join(ROOT, ".verify", "crypt-stills", "hub");
const [a, b, out] = process.argv.slice(2);
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname).slice(
    1,
  );
  if (!path)
    return res
      .writeHead(200, { "content-type": "text/html" })
      .end("<!doctype html><title>diff</title>");
  let body;
  try {
    body = readFileSync(join(DIR, path));
  } catch {
    return res.writeHead(404).end();
  }
  res.writeHead(200, { "content-type": "image/png" }).end(body);
});
await new Promise((r) => server.listen(4189, "127.0.0.1", r));
const profile = join(ROOT, ".verify", "edge-crypt-diff");
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    "--remote-debugging-port=9352",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "about:blank",
  ],
  { stdio: "ignore" },
);
let code = 0;
let ws;
try {
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (
        await (await fetch("http://127.0.0.1:9352/json/list")).json()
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
  await send("Page.navigate", { url: "http://127.0.0.1:4189/" });
  await sleep(500);
  const m = await send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i };
      const [x, y] = await Promise.all([load('/${a}'), load('/${b}')]);
      if (x.width !== y.width || x.height !== y.height) return { error: 'sizes differ' };
      const w = x.width, h = x.height;
      const px = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, w, h).data };
      const p = px(x), q = px(y);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const d = g.createImageData(w, h);
      let changed = 0, max = 0, sum = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let i = 0; i < p.length; i += 4) {
        const dd = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
        sum += (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2])) / 3;
        if (dd > max) max = dd;
        if (dd > 2) { changed++; const k = i / 4, xx = k % w, yy = (k - xx) / w; x0 = Math.min(x0, xx); y0 = Math.min(y0, yy); x1 = Math.max(x1, xx); y1 = Math.max(y1, yy) }
        const v = Math.min(255, dd * 8); d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255;
      }
      g.putImageData(d, 0, 0);
      return { width: w, height: h, changedPixels: changed, changedShare: +(changed / (w * h)).toFixed(6), maxChannelDiff: max, meanAbsDiff: +(sum / (w * h)).toFixed(4), changedBox: x1 < 0 ? null : [x0, y0, x1, y1], png: c.toDataURL('image/png').split(',')[1] };
    })()`,
  });
  const r = m.result?.result?.value;
  if (!r || r.error)
    throw new Error(
      r?.error ?? JSON.stringify(m.result?.exceptionDetails ?? m),
    );
  writeFileSync(join(DIR, out), Buffer.from(r.png, "base64"));
  delete r.png;
  console.log(JSON.stringify({ before: a, after: b, ...r }));
} catch (err) {
  console.log("ERROR", String(err?.stack ?? err));
  code = 1;
} finally {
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
  }, 1200);
}
