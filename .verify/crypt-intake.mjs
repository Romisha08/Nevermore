// Clockwork Crypt painted-layer intake (Spec 04 task 4.2c; design 5.3.5, 5.3.12; D39). Scratch, not shipped.
//
//   node .verify/crypt-intake.mjs               check the WebP files in src/assets/scenes/realms/clockwork-crypt/
//   node .verify/crypt-intake.mjs --self-test   encode three synthetic WebP layers with Edge into
//                                               .verify/crypt-intake-fixture/ and check those instead
//
// Per delivered file: WebP, the exact manifest pixel size, alpha where required (header checks),
// then genuine alpha, rectangular edges and halo fringes measured from the decoded pixels in
// headless Edge. Then the REQ-R13-12 totals. Writes .verify/crypt-intake.json and prints a report.
// Light direction, palette and the child-safety checklist stay visual checks at Checkpoint 4a.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { gzipSync } from "node:zlib";

import { readWebpHeader } from "../src/core/realm/webpHeader.ts";
import { alphaFindings, alphaReport, cryptBudget, expectedPixels, layerFileProblems } from "../src/realms/ClockworkCrypt/content/intake.ts";
import { CRYPT_ART_DIR, CRYPT_LAYERS } from "../src/realms/ClockworkCrypt/content/layers.ts";

const ROOT = resolve(import.meta.dirname, "..");
const SELF_TEST = process.argv.includes("--self-test");
const ART = join(ROOT, "src", "assets", "scenes", "realms", CRYPT_ART_DIR);
const DIR = SELF_TEST ? join(ROOT, ".verify", "crypt-intake-fixture") : ART;
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const KB = 1024;
const log = (...a) => console.log(...a);

// One local server for a blank page and the art, so canvas pixels are readable (same origin).
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === "/") {
    res.writeHead(200, { "content-type": "text/html" }).end("<!doctype html><title>intake</title>");
    return;
  }
  const file = join(DIR, path.slice(1));
  if (!existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": extname(file) === ".webp" ? "image/webp" : "application/octet-stream" }).end(readFileSync(file));
});

let edge;
let ws;
let seq = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((r) => {
    const id = ++seq;
    pending.set(id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => {
  const m = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description ?? m.result.exceptionDetails.text);
  return m.result?.result?.value;
};
async function openBrowser() {
  await new Promise((r) => server.listen(4187, "127.0.0.1", r));
  const profile = join(ROOT, ".verify", "edge-crypt-intake");
  edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9350", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
  let url;
  for (let i = 0; i < 80 && !url; i++) {
    try {
      url = (await (await fetch("http://127.0.0.1:9350/json/list")).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
  if (!url) throw new Error("Edge did not start");
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  await send("Page.navigate", { url: "http://127.0.0.1:4187/" });
  await sleep(500);
  return profile;
}
function closeBrowser(profile) {
  try {
    ws?.close();
  } catch {
    /* closed */
  }
  if (edge) spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"], { stdio: "ignore" });
  server.close();
  if (profile) setTimeout(() => rmSync(profile, { recursive: true, force: true }), 800);
}

/** Self-test fixtures: a good cut-out for L4, an opaque "fake alpha" L3, and a wrong-size L2. */
async function writeFixtures() {
  rmSync(DIR, { recursive: true, force: true });
  mkdirSync(DIR, { recursive: true });
  const make = async (w, h, kind) =>
    ev(`(async () => {
      const c = document.createElement('canvas'); c.width = ${String(w)}; c.height = ${String(h)};
      const g = c.getContext('2d');
      if ('${kind}' === 'cutout') {
        const r = g.createRadialGradient(${String(w / 2)}, ${String(h / 2)}, ${String(h * 0.25)}, ${String(w / 2)}, ${String(h / 2)}, ${String(h * 0.42)});
        r.addColorStop(0, 'rgba(169,116,47,1)'); r.addColorStop(1, 'rgba(169,116,47,0)');
        g.fillStyle = r; g.fillRect(0, 0, ${String(w)}, ${String(h)});
      } else { g.fillStyle = '#123A40'; g.fillRect(0, 0, ${String(w)}, ${String(h)}); }
      return c.toDataURL('image/webp', 0.8).split(',')[1];
    })()`);
  const files = [
    ["l4-ledge.webp", 1000, 500, "cutout"],
    ["l3-mid-valley.webp", 1600, 600, "opaque"],
    ["l2-far-valley.webp", 1600, 900, "cutout"],
  ];
  for (const [name, w, h, kind] of files) writeFileSync(join(DIR, name), Buffer.from(await make(w, h, kind), "base64"));
  log(`self-test: wrote ${String(files.length)} synthetic WebP files to ${DIR}`);
}

/** Decodes a delivered file in the page and measures its alpha with the same pure function the tests use. */
async function measureAlpha(name, width, height) {
  return ev(`(async () => {
    const alphaReport = ${alphaReport.toString()};
    const img = new Image(); img.src = '/${name}'; await img.decode();
    const c = document.createElement('canvas'); c.width = ${String(width)}; c.height = ${String(height)};
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    return alphaReport(g.getImageData(0, 0, ${String(width)}, ${String(height)}).data, ${String(width)}, ${String(height)});
  })()`);
}

const svgTransfer = (rel) => gzipSync(readFileSync(join(ART, rel))).length;

let profile;
let exitCode = 0;
const report = { mode: SELF_TEST ? "self-test" : "delivered", dir: DIR, layers: [], budget: null };
try {
  const needsBrowser = SELF_TEST || (existsSync(DIR) && readdirSync(DIR).some((f) => f.endsWith(".webp")));
  if (needsBrowser) profile = await openBrowser();
  if (SELF_TEST) await writeFixtures();
  const delivered = new Set(existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".webp")) : []);
  const known = new Set(CRYPT_LAYERS.map((l) => l.webp).filter(Boolean));
  for (const f of delivered) if (!known.has(f)) report.layers.push({ file: f, status: "returned", problems: [`${f}: not a manifest file name (see content/layers.ts)`] });

  const art = [];
  // Every SVG placeholder and sprite counts toward the transfer and first-frame totals.
  for (const l of CRYPT_LAYERS) art.push({ layerId: l.id, kind: "svg", transfer: svgTransfer(l.svg), decoded: 0 });
  for (const f of readdirSync(join(ART, "sprites"))) if (f.endsWith(".svg")) art.push({ layerId: "sprite", kind: "svg", transfer: svgTransfer(join("sprites", f)), decoded: 0 });

  for (const l of CRYPT_LAYERS.filter((x) => x.kind === "painted")) {
    if (!delivered.has(l.webp)) {
      report.layers.push({ id: l.id, file: l.webp, status: "not delivered" });
      continue;
    }
    const bytes = readFileSync(join(DIR, l.webp));
    const info = readWebpHeader(new Uint8Array(bytes));
    const problems = layerFileProblems(l, info);
    let alpha = null;
    let findings = [];
    if (info) {
      alpha = await measureAlpha(l.webp, info.width, info.height);
      findings = alphaFindings(l, alpha);
    }
    const want = expectedPixels(l);
    report.layers.push({
      id: l.id,
      file: l.webp,
      status: problems.length || findings.length ? "returned" : "accepted for the gate",
      header: info,
      expected: want,
      transferKB: +(bytes.length / KB).toFixed(1),
      decodedMB: info ? +((info.width * info.height * 4) / KB / KB).toFixed(2) : null,
      alpha,
      problems: [...problems, ...findings],
    });
    art.push({ layerId: l.id, kind: "webp", transfer: bytes.length, decoded: info ? info.width * info.height * 4 : 0 });
  }
  const b = cryptBudget(art);
  report.budget = { decodedRasterMB: +(b.decodedRaster / KB / KB).toFixed(2), totalTransferKB: +(b.totalTransfer / KB).toFixed(1), firstFrameKB: +(b.firstFrameTransfer / KB).toFixed(1), problems: b.problems };

  for (const r of report.layers) {
    log(`${r.id ?? r.file}: ${r.status}${r.transferKB !== undefined ? ` (${String(r.transferKB)} kB, ${String(r.decodedMB)} MB decoded)` : ""}`);
    for (const p of r.problems ?? []) log(`    ${p}`);
  }
  log(`budget: decoded raster ${String(report.budget.decodedRasterMB)} MB (limit 36), total transfer ${String(report.budget.totalTransferKB)} kB (limit 2560), first frame ${String(report.budget.firstFrameKB)} kB (limit 450)`);
  for (const p of b.problems) log(`    ${p}`);
  if (!delivered.size) log("no painted layers delivered yet: the hub uses the SVG placeholders");
  writeFileSync(join(ROOT, ".verify", SELF_TEST ? "crypt-intake-selftest.json" : "crypt-intake.json"), JSON.stringify(report, null, 1));
  if (SELF_TEST) {
    // The self-test passes only if each fixture gets the verdict it was built for.
    const by = Object.fromEntries(report.layers.filter((r) => r.id).map((r) => [r.id, r]));
    const ok =
      by["l4-ledge"]?.status === "accepted for the gate" &&
      by["l3-mid-valley"]?.status === "returned" &&
      (by["l3-mid-valley"]?.problems ?? []).some((p) => /alpha/.test(p)) &&
      by["l2-far-valley"]?.status === "returned" &&
      (by["l2-far-valley"]?.problems ?? []).some((p) => /needs exactly 1600×700/.test(p));
    log(ok ? "self-test passed" : "SELF-TEST FAILED");
    exitCode = ok ? 0 : 1;
    rmSync(DIR, { recursive: true, force: true });
  } else if (report.layers.some((r) => r.status === "returned") || b.problems.length) exitCode = 1;
} catch (err) {
  log("ERROR", String(err?.stack ?? err));
  exitCode = 2;
} finally {
  closeBrowser(profile);
  setTimeout(() => process.exit(exitCode), 1200);
}
