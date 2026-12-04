// Checkpoint 4a: the Crypt environment composite and layer sheets (Spec 04, tasks 4.2a/4.2c).
// Stacks whichever of WebP or SVG exists for each layer, draws the overlays and, optionally,
// the hotspot circles and the central column, then screenshots with headless Edge.
// node .verify/crypt-composite.mjs
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

import {
  ARTBOARD,
  CRYPT_ART_DIR,
  CRYPT_FOREGROUND_RECTS,
  CRYPT_HOTSPOTS,
  CRYPT_LAYERS,
  CRYPT_OVERLAYS,
  decodedBytes,
} from "../src/realms/ClockworkCrypt/content/layers.ts";

const ROOT = resolve(import.meta.dirname, "..");
const ART = join(ROOT, "src", "assets", "scenes", "realms", CRYPT_ART_DIR);
const OUT = join(ROOT, ".verify", "crypt-stills");
const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
mkdirSync(OUT, { recursive: true });

const href = (rel) => "file:///" + join(ART, rel).replaceAll("\\", "/");

function layerSource(layer) {
  if (layer.webp && existsSync(join(ART, layer.webp)))
    return { rel: layer.webp, kind: "webp" };
  return { rel: layer.svg, kind: "svg" };
}

// Level 0 is "everything still, lamps dim, clock face dark" (design 5.3). `restored` shows the lit state.
function overlayStyle(o, restored) {
  if (o.id === "clock-face-lit") return restored ? "" : "display:none;";
  if (o.id.startsWith("window-glow")) return restored ? "" : "opacity:.42;";
  if (o.id.startsWith("lamp")) return restored ? "" : "opacity:.5;";
  return "";
}

function stageHtml({
  overlays = true,
  hotspots = false,
  only = null,
  restored = false,
} = {}) {
  let h = "";
  for (const layer of CRYPT_LAYERS) {
    if (only && layer.id !== only) continue;
    const { rel } = layerSource(layer);
    const b = layer.box;
    h += `<img src="${href(rel)}" style="position:absolute;left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;max-width:none">`;
    if (overlays && !only) {
      for (const o of CRYPT_OVERLAYS) {
        if (o.above !== layer.id) continue;
        h += `<img src="${href(o.sprite)}" style="position:absolute;left:${o.x - o.width / 2}px;top:${o.y - o.height / 2}px;width:${o.width}px;height:${o.height}px;max-width:none;${overlayStyle(o, restored)}">`;
      }
    }
  }
  if (hotspots) {
    h += `<div style="position:absolute;left:592px;top:250px;width:416px;height:510px;border:2px dashed #FFD98A;opacity:.55;box-sizing:border-box"></div>`;
    for (const r of CRYPT_FOREGROUND_RECTS)
      h += `<div style="position:absolute;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;border:2px dashed #7A2236;opacity:.8;box-sizing:border-box"></div>`;
    for (const [id, p] of Object.entries(CRYPT_HOTSPOTS)) {
      h += `<div style="position:absolute;left:${p.x - 62}px;top:${p.y - 62}px;width:124px;height:124px;border-radius:50%;border:4px solid #FFCF7A;box-sizing:border-box;background:rgba(244,168,50,.12)"></div>`;
      h += `<div style="position:absolute;left:${p.x - 100}px;top:${p.y + 66}px;width:200px;text-align:center;font:600 16px Segoe UI,sans-serif;color:#FFCF7A;text-shadow:0 1px 3px #0D0A1A">${id}</div>`;
    }
  }
  return h;
}

const page = (inner, css = "") =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>html,body{margin:0;background:#0D0A1A;overflow:hidden}${css}</style></head><body>${inner}</body></html>`;

function view(w, h, opts = {}, zoom = null) {
  let s = Math.max(w / ARTBOARD.width, h / ARTBOARD.height);
  let tx = (w - ARTBOARD.width * s) / 2;
  let ty = (h - ARTBOARD.height * s) / 2;
  if (zoom) {
    s = zoom.scale;
    tx = w / 2 - zoom.cx * s;
    ty = h / 2 - zoom.cy * s;
  }
  return page(
    `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden;background:#0D0A1A"><div style="position:absolute;left:0;top:0;width:${ARTBOARD.width}px;height:${ARTBOARD.height}px;transform-origin:0 0;transform:translate(${tx}px,${ty}px) scale(${s})">${stageHtml(opts)}</div></div>`,
  );
}

function layerSheet(bg, label) {
  const cell = (layer) => {
    const { rel } = layerSource(layer);
    const sc = 0.4;
    const b = layer.box;
    return `<div style="margin:8px"><div style="font:600 14px Segoe UI,sans-serif;color:#FFCF7A;margin-bottom:4px">${layer.id} (${b.width}×${b.height} at x ${b.x}, y ${b.y})</div><div style="width:${b.width * sc}px;height:${b.height * sc}px;background:${bg};position:relative"><img src="${href(rel)}" style="position:absolute;left:0;top:0;width:${b.width * sc}px;height:${b.height * sc}px;max-width:none"></div></div>`;
  };
  return page(
    `<div style="padding:8px;display:flex;flex-wrap:wrap;width:1380px;background:#1A1430"><div style="width:100%;font:700 18px Segoe UI,sans-serif;color:#EEF0F8;margin:4px 8px">Layers alone on ${label}</div>${CRYPT_LAYERS.map(cell).join("")}</div>`,
    "html,body{overflow:visible}",
  );
}

function spriteSheet() {
  const seen = new Map();
  for (const o of CRYPT_OVERLAYS)
    if (!seen.has(o.sprite)) seen.set(o.sprite, o);
  const cells = [...seen.values()]
    .map((o) => {
      const sc = Math.min(2, 220 / Math.max(o.width, o.height));
      return `<div style="margin:8px;width:240px"><div style="font:600 13px Segoe UI,sans-serif;color:#FFCF7A;margin-bottom:4px">${o.sprite.replace("sprites/", "")}</div><div style="height:240px;background:#123A40;display:flex;align-items:center;justify-content:center"><img src="${href(o.sprite)}" style="width:${o.width * sc}px;height:${o.height * sc}px"></div></div>`;
    })
    .join("");
  return page(
    `<div style="padding:8px;display:flex;flex-wrap:wrap;width:1300px;background:#1A1430">${cells}</div>`,
    "html,body{overflow:visible}",
  );
}

let n = 0;
function shoot(name, html, w, h) {
  const htmlPath = join(OUT, `${name}.html`);
  writeFileSync(htmlPath, html, "utf8");
  const png = join(OUT, `${name}.png`);
  if (existsSync(png)) rmSync(png);
  const profile = join(ROOT, ".verify", `edge-crypt-${String(++n)}`);
  spawnSync(
    EDGE,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--virtual-time-budget=4000",
      "--no-first-run",
      `--user-data-dir=${profile}`,
      `--window-size=${w},${h}`,
      `--screenshot=${png}`,
      "file:///" + htmlPath.replaceAll("\\", "/"),
    ],
    { stdio: "ignore", timeout: 60000 },
  );
  for (let i = 0; i < 30 && !existsSync(png); i++)
    spawnSync("powershell", [
      "-NoProfile",
      "-Command",
      "Start-Sleep -Milliseconds 400",
    ]);
  rmSync(profile, { recursive: true, force: true });
  return existsSync(png) ? statSync(png).size : -1;
}

const report = [];
const jobs = [
  ["composite-1366x768", view(1366, 768, { overlays: true }), 1366, 768],
  ["composite-1920x1080", view(1920, 1080, { overlays: true }), 1920, 1080],
  [
    "composite-1366x768-restored",
    view(1366, 768, { overlays: true, restored: true }),
    1366,
    768,
  ],
  ["composite-568x320", view(568, 320, { overlays: true }), 568, 320],
  ["composite-390x844-portrait", view(390, 844, { overlays: true }), 390, 844],
  [
    "composite-1366x768-hotspots",
    view(1366, 768, { overlays: true, hotspots: true }),
    1366,
    768,
  ],
  [
    "composite-zoom200-clockhouse",
    view(1600, 900, { overlays: true }, { scale: 2, cx: 1067, cy: 330 }),
    1600,
    900,
  ],
  [
    "composite-zoom200-ledge",
    view(1600, 900, { overlays: true }, { scale: 2, cx: 800, cy: 560 }),
    1600,
    900,
  ],
  ["layers-on-grey", layerSheet("#808080", "mid-grey"), 1400, 1400],
  ["layers-on-light", layerSheet("#E8D5A3", "a light background"), 1400, 1400],
  ["sprites", spriteSheet(), 1320, 1100],
];
for (const [name, html, w, h] of jobs)
  report.push(`${name}: ${shoot(name, html, w, h)} bytes`);

// Budget readout for the sheet header.
let decoded = 0;
for (const l of CRYPT_LAYERS)
  if (l.kind === "painted") decoded += decodedBytes(l);
report.push(
  `painted layers decoded if delivered at the manifest size: ${(decoded / 1048576).toFixed(2)} MB`,
);
writeFileSync(join(OUT, "report.txt"), report.join("\n"), "utf8");
console.log(report.join("\n"));
