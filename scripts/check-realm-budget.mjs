/**
 * Nevermore — realm size budget checker (Spec 04 task 1.12, REQ-R09-05).
 * Node built-ins only. Not wired into package.json; run it after a build:
 *
 *   npm run build
 *   node scripts/check-realm-budget.mjs
 *
 * Limits (REQ-R09-05), all gzip unless noted:
 *   - each realm's own initial JS                  60 kB, beyond the shared foundation
 *   - the shared realm foundation                  45 kB (code loaded by two or more realms)
 *   - a realm's initial (hub) art                  400 kB transferred
 *   - each activity's close-up art                 150 kB, loaded when it first opens
 *   - decoded images per realm, estimated          40 MB (the Spec 03 budget)
 *
 * How chunks are found: the realm loader map (src/core/routing/realmLoaders.ts)
 * builds to `"<realm-id>":()=>…import("./scene-….js")`. Each realm's chunk and
 * the chunks it imports statically are its initial load. Chunks it imports
 * dynamically are its activities. A chunk reached by two or more realms is
 * shared foundation. The entry chunk (in dist/index.html) is never counted.
 *
 * Clockwork Crypt decoded images (task 4.11): the image elements the hub renders, at their
 * rendered size at 1920×1080 and DPR 1 (content/renderedImages.ts), against the same 40 MB.
 * Decoded size estimate for the other realms: SVG at its viewBox size at 2× device pixel ratio,
 * 4 bytes per pixel; raster images at their own pixel size, 4 bytes per pixel
 * (PNG and WebP read from their headers).
 *
 * Clockwork Crypt (amendment A8, task 4.2c, REQ-R13-12), in place of the 400 kB hub-art figure:
 *   - decoded raster art                           36 MB
 *   - total art transfer                           2.5 MB (SVG gzip, WebP as sent)
 *   - first-frame art (SVG placeholders, L0, L1, L4) 450 kB
 *   - the entrance chunk (Three.js and entrance code) 180 kB gzip, lazy only
 * Needs Node 22.18 or later (it loads three pure TypeScript modules with type stripping).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { basename, join, resolve } from "node:path";
import process from "node:process";

// Spec 04 task 4.2c (amendment A8): WebP headers and the Clockwork Crypt budget (REQ-R13-12).
// These modules are pure TypeScript with type-only imports, loaded through Node's type stripping.
import { readWebpHeader } from "../src/core/realm/webpHeader.ts";
import {
  CRYPT_ART_LIMITS,
  cryptBudget,
} from "../src/realms/ClockworkCrypt/content/intake.ts";
import {
  CRYPT_LAYERS,
  CRYPT_OVERLAYS,
} from "../src/realms/ClockworkCrypt/content/layers.ts";
// Task 4.11: the Crypt's decoded-image figure counts the images the hub renders, at 1920×1080, DPR 1.
import {
  BUDGET_VIEWPORT,
  renderedBytes,
  renderedImages,
} from "../src/realms/ClockworkCrypt/content/renderedImages.ts";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const assets = join(dist, "assets");

const KB = 1024;
const LIMITS = {
  realmJs: 60 * KB,
  foundation: 45 * KB,
  hubArt: 400 * KB,
  activityArt: 150 * KB,
  decoded: 40 * KB * KB,
};
const REALM_IDS = [
  "whispering-wilds",
  "midnight-athenaeum",
  "clockwork-crypt",
  "thornveil-conservatory",
  "peculiar-atelier",
  "hollow-hearth",
];
const ART = /\.(svg|png|webp|jpe?g|avif)$/;

if (!existsSync(assets)) {
  console.log("CHECK FAILED\n  dist/assets not found: run npm run build first");
  process.exit(1);
}

const files = readdirSync(assets);
const text = new Map(
  files
    .filter((f) => f.endsWith(".js"))
    .map((f) => [f, readFileSync(join(assets, f), "utf8")]),
);
const gz = (f) => gzipSync(readFileSync(join(assets, f))).length;
const kb = (n) => `${(n / KB).toFixed(1)} kB`;
const entry = new Set(
  [
    ...readFileSync(join(dist, "index.html"), "utf8").matchAll(
      /assets\/([^"']+\.js)/g,
    ),
  ].map((m) => m[1]),
);

/** Static and dynamic chunk imports of a built chunk. */
function importsOf(file) {
  const src = text.get(file) ?? "";
  const statics = new Set();
  const dynamics = new Set();
  for (const m of src.matchAll(
    /(?:^|[;\s}])(?:import|export)\s*(?:[\w*{}\s,$]+from\s*)?["']\.\/([^"']+\.js)["']/g,
  ))
    statics.add(m[1]);
  for (const m of src.matchAll(/import\(\s*["']\.\/([^"']+\.js)["']\s*\)/g))
    dynamics.add(m[1]);
  return { statics, dynamics };
}

/** A chunk plus everything it imports statically, minus the entry chunk. */
function staticClosure(start) {
  const seen = new Set();
  const stack = [start];
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f) || entry.has(f) || !text.has(f)) continue;
    seen.add(f);
    for (const s of importsOf(f).statics) stack.push(s);
  }
  return seen;
}

/** Art files a set of chunks refers to by name. */
function artOf(chunks) {
  const art = new Set();
  for (const c of chunks) {
    const src = text.get(c) ?? "";
    for (const f of files) if (ART.test(f) && src.includes(f)) art.add(f);
  }
  return art;
}

function decodedBytes(file) {
  const buf = readFileSync(join(assets, file));
  if (file.endsWith(".svg")) {
    const vb =
      /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(
        buf.toString("utf8"),
      );
    const [w, h] = vb ? [Number(vb[1]), Number(vb[2])] : [1600, 900];
    return w * h * 4 * 4;
  }
  if (file.endsWith(".png") && buf.length > 24)
    return buf.readUInt32BE(16) * buf.readUInt32BE(20) * 4;
  if (file.endsWith(".webp")) {
    const info = readWebpHeader(new Uint8Array(buf));
    if (info) return info.width * info.height * 4;
  }
  // Other raster formats need owner approval (REQ-R09-06); count them as a full-screen 2× image.
  return 3200 * 1800 * 4;
}

/** The Crypt manifest layer a built art file belongs to ("l1-clockhouse-AbC123.webp" → "l1-clockhouse"), or "sprite". */
function cryptLayerOf(file) {
  const stem = (name) => name.slice(0, name.lastIndexOf("."));
  const l = CRYPT_LAYERS.find(
    (x) =>
      file.startsWith(`${stem(x.svg)}-`) ||
      (x.webp && file.startsWith(`${stem(x.webp)}-`)),
  );
  return l ? l.id : "sprite";
}

/** REQ-R13-12 for the Crypt: decoded raster, total transfer and first-frame transfer. */
function cryptArtProblems(hubArt) {
  const art = [...hubArt].map((f) => ({
    layerId: cryptLayerOf(f),
    kind: f.endsWith(".webp") ? "webp" : "svg",
    // SVG is served compressed; WebP is already compressed and sent as it is.
    transfer: f.endsWith(".webp")
      ? readFileSync(join(assets, f)).length
      : gz(f),
    decoded: f.endsWith(".svg") ? 0 : decodedBytes(f),
  }));
  const b = cryptBudget(art);
  const painted = art.filter((a) => a.kind === "webp").length;
  console.log(
    `  crypt art (REQ-R13-12): ${String(painted)} painted layer(s); decoded raster ${(b.decodedRaster / KB / KB).toFixed(2)} MB (limit ${(CRYPT_ART_LIMITS.decodedRaster / KB / KB).toFixed(0)} MB), total transfer ${kb(b.totalTransfer)} (limit ${kb(CRYPT_ART_LIMITS.totalTransfer)}), first frame ${kb(b.firstFrameTransfer)} (limit ${kb(CRYPT_ART_LIMITS.firstFrameTransfer)})`,
  );
  return b.problems.map((p) => `clockwork-crypt: ${p}`);
}

/**
 * The Crypt entrance chunk (REQ-R13-12): Three.js and the entrance code in lazy chunks only,
 * reached by dynamic import alone, at most 180 kB gzip, and never in the entry chunk or any
 * realm's initial load. Three.js leaves "THREE.WebGLRenderer" in its warning strings.
 */
function entranceProblems(initialSets) {
  const three = [...text]
    .filter(([, src]) => src.includes("THREE.WebGLRenderer"))
    .map(([f]) => f);
  if (three.length === 0) {
    console.log("entrance chunk: none found");
    return [
      "entrance: no Three.js chunk was found in the build (task 4.5a ships one)",
    ];
  }
  const out = [];
  const total = three.reduce((s, f) => s + gz(f), 0);
  console.log(
    `entrance chunk(s): ${three.map((f) => basename(f)).join(", ")}, ${kb(total)} gzip (limit ${kb(CRYPT_ART_LIMITS.entranceChunkGzip)})`,
  );
  if (total > CRYPT_ART_LIMITS.entranceChunkGzip)
    out.push(
      `entrance chunk ${kb(total)} is over ${kb(CRYPT_ART_LIMITS.entranceChunkGzip)}`,
    );
  for (const f of three) {
    if (entry.has(f)) out.push(`entrance: ${f} is in the entry chunk`);
    for (const [id, set] of initialSets)
      if (set.has(f))
        out.push(
          `entrance: ${f} is in ${id}'s initial load (it must be a lazy chunk)`,
        );
    for (const [other] of text)
      if (importsOf(other).statics.has(f))
        out.push(`entrance: ${other} imports ${f} statically`);
  }
  return out;
}

// Find each realm's scene chunk through the built loader map.
const sceneOf = new Map();
for (const src of text.values()) {
  for (const id of REALM_IDS) {
    const m = new RegExp(
      `["']?${id}["']?\\s*:\\s*\\(\\)\\s*=>[^,]{0,200}?import\\(\\s*["']\\.\\/([^"']+\\.js)["']`,
    ).exec(src);
    if (m && !sceneOf.has(id)) sceneOf.set(id, m[1]);
  }
}

const problems = [];
for (const id of REALM_IDS)
  if (!sceneOf.has(id))
    problems.push(`${id}: its scene chunk was not found in the build`);

const initial = new Map([...sceneOf].map(([id, f]) => [id, staticClosure(f)]));
const reach = new Map();
for (const set of initial.values())
  for (const c of set) reach.set(c, (reach.get(c) ?? 0) + 1);
const foundation = [...reach].filter(([, n]) => n >= 2).map(([c]) => c);
const foundationGz = foundation.reduce((s, c) => s + gz(c), 0);

console.log(
  `shared realm foundation: ${foundation.length} chunk(s), ${kb(foundationGz)} gzip (limit ${kb(LIMITS.foundation)})`,
);
if (foundationGz > LIMITS.foundation)
  problems.push(
    `shared foundation ${kb(foundationGz)} is over ${kb(LIMITS.foundation)}`,
  );

for (const [id, chunks] of initial) {
  const own = [...chunks].filter((c) => !foundation.includes(c));
  const jsGz = own.reduce((s, c) => s + gz(c), 0);
  const hub = artOf(chunks);
  const hubGz = [...hub].reduce((s, f) => s + gz(f), 0);
  const activityChunks = new Set();
  for (const c of chunks)
    for (const d of importsOf(c).dynamics)
      if (
        !chunks.has(d) &&
        !entry.has(d) &&
        !text.get(d)?.includes("THREE.WebGLRenderer")
      )
        activityChunks.add(d);
  let decoded = [...hub].reduce((s, f) => s + decodedBytes(f), 0);
  if (id === "clockwork-crypt") {
    // Rendered image instances, not every SVG file at its viewBox at 2× (design note, task 4.11).
    const painted = new Set(
      [...hub].filter((f) => f.endsWith(".webp")).map(cryptLayerOf),
    );
    const images = renderedImages(
      CRYPT_LAYERS,
      CRYPT_OVERLAYS,
      painted,
      BUDGET_VIEWPORT,
    );
    decoded = renderedBytes(images);
    console.log(
      `  crypt rendered images at ${BUDGET_VIEWPORT.width}×${BUDGET_VIEWPORT.height}, DPR ${BUDGET_VIEWPORT.dpr}: ${images.length} image(s)`,
    );
  }
  console.log(
    `${id}: js ${kb(jsGz)} (limit ${kb(LIMITS.realmJs)}), hub art ${hub.size} file(s) ${kb(hubGz)} (limit ${kb(LIMITS.hubArt)}), activities ${activityChunks.size}`,
  );
  if (jsGz > LIMITS.realmJs)
    problems.push(
      `${id}: initial JS ${kb(jsGz)} is over ${kb(LIMITS.realmJs)}`,
    );
  // REQ-R09-06 (A8): the Crypt's 400 kB hub-art figure is replaced by the REQ-R13-12 budget.
  if (id === "clockwork-crypt") problems.push(...cryptArtProblems(hub));
  else if (hubGz > LIMITS.hubArt)
    problems.push(`${id}: hub art ${kb(hubGz)} is over ${kb(LIMITS.hubArt)}`);
  for (const a of activityChunks) {
    const art = [...artOf(staticClosure(a))].filter((f) => !hub.has(f));
    const artGz = art.reduce((s, f) => s + gz(f), 0);
    decoded += art.reduce((s, f) => s + decodedBytes(f), 0);
    console.log(
      `  activity ${basename(a)}: art ${art.length} file(s) ${kb(artGz)} (limit ${kb(LIMITS.activityArt)})`,
    );
    if (artGz > LIMITS.activityArt)
      problems.push(
        `${id}: activity ${a} art ${kb(artGz)} is over ${kb(LIMITS.activityArt)}`,
      );
  }
  console.log(
    `  decoded images, estimated: ${(decoded / KB / KB).toFixed(1)} MB (limit 40 MB)`,
  );
  if (decoded > LIMITS.decoded)
    problems.push(
      `${id}: decoded images ${(decoded / KB / KB).toFixed(1)} MB are over 40 MB`,
    );
}

problems.push(...entranceProblems(initial));

if (problems.length) {
  console.log("CHECK FAILED");
  for (const p of problems) console.log("  " + p);
  process.exit(1);
}
console.log("check passed");
