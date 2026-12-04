/**
 * Nevermore — Enchanted Atlas art and size checker (Spec 03 design §7.3, §11.2).
 * Node built-ins only. Not wired into package.json; run it directly:
 *
 *   node scripts/check-atlas-budget.mjs --art            check every Atlas SVG
 *   node scripts/check-atlas-budget.mjs --art <dir>      check SVGs in another folder
 *   node scripts/check-atlas-budget.mjs --build          check the built bundle in dist/
 *
 * Art rules: no <filter>, <text>, <image>, <script> or external references;
 * only colours from src/core/tokens/tokens.ts; each file 80 kB or less; all
 * Atlas art 700 kB or less; every kingdom land.svg has at least 20 prop groups.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join, relative, resolve, sep } from "node:path";
import process from "node:process";

const root = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const MAX_FILE = 80 * 1024;
const MAX_TOTAL = 700 * 1024;
const MIN_PROPS = 20;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function tokenColours() {
  const src = readFileSync(join(root, "src/core/tokens/tokens.ts"), "utf8");
  return new Set(
    [...src.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase()),
  );
}

function checkArt(dir) {
  const tokens = tokenColours();
  const files = walk(dir).filter((f) => f.endsWith(".svg"));
  const problems = [];
  let total = 0;
  for (const file of files) {
    const rel = relative(root, file).split(sep).join("/");
    const text = readFileSync(file, "utf8");
    total += text.length;
    if (text.length > MAX_FILE)
      problems.push(`${rel}: ${text.length} bytes is over ${MAX_FILE}`);
    for (const tag of [
      "<filter",
      "<text",
      "<image",
      "<script",
      "<foreignObject",
    ]) {
      if (text.includes(tag)) problems.push(`${rel}: contains ${tag}`);
    }
    for (const m of text.matchAll(/(?:xlink:)?href="([^"]*)"/g)) {
      if (!m[1].startsWith("#"))
        problems.push(`${rel}: external reference ${m[1]}`);
    }
    if (/url\((?!#)/.test(text))
      problems.push(`${rel}: url() that is not an internal reference`);
    for (const m of text.matchAll(/#[0-9A-Fa-f]{3,8}\b/g)) {
      const c = m[0].toUpperCase();
      if (!tokens.has(c))
        problems.push(`${rel}: colour ${m[0]} is not a design token`);
    }
    if (/rgba?\(|hsla?\(/.test(text))
      problems.push(`${rel}: uses rgb() or hsl() colours`);
    if (
      !text.trimStart().startsWith("<svg") ||
      !text.trimEnd().endsWith("</svg>")
    )
      problems.push(`${rel}: not a complete SVG`);
    if (rel.endsWith("/land.svg") && rel.includes("/kingdoms/")) {
      const props = new Set(
        [...text.matchAll(/id="prop-([^"]+)"/g)].map((m) => m[1]),
      ).size;
      if (props < MIN_PROPS)
        problems.push(
          `${rel}: ${props} prop groups, needs at least ${MIN_PROPS}`,
        );
    }
  }
  if (total > MAX_TOTAL)
    problems.push(`all art: ${total} bytes is over ${MAX_TOTAL}`);
  console.log(
    `art: ${files.length} SVG files, ${total} bytes (limit ${MAX_TOTAL})`,
  );
  return problems;
}

// Budgets from design §11.2. The main-bundle baseline is the build just before
// Spec 03 began (the Spec 02 close-out): Vite reported 159.63 kB gzip, where
// Vite's kB is 1000 bytes. Growth is measured against that, in bytes.
const MAX_ATLAS_CHUNK_GZIP = 60 * 1024;
const MAIN_BASELINE_GZIP = 159.63 * 1000;
const MAX_MAIN_GROWTH_GZIP = 2 * 1024;

function checkBuild() {
  const assets = join(root, "dist", "assets");
  if (!existsSync(assets))
    return ["dist/assets not found: run npm run build first"];
  const problems = [];
  const js = walk(assets).filter((f) => f.endsWith(".js"));
  const html = readFileSync(join(root, "dist", "index.html"), "utf8");
  for (const file of js) {
    const name = relative(assets, file);
    const gz = gzipSync(readFileSync(file)).length;
    const isMain = html.includes(name);
    const isAtlas =
      /AtlasScene/i.test(name) ||
      readFileSync(file, "utf8").includes("data-atlas");
    console.log(
      `${isMain ? "main " : isAtlas ? "atlas" : "chunk"}  ${name}  ${(gz / 1024).toFixed(1)} kB gzip`,
    );
    if (isMain && gz > MAIN_BASELINE_GZIP + MAX_MAIN_GROWTH_GZIP) {
      problems.push(
        `main bundle ${(gz / 1024).toFixed(1)} kB gzip grew more than 2 kB over ${(MAIN_BASELINE_GZIP / 1024).toFixed(1)} kB`,
      );
    }
    if (!isMain && isAtlas && gz > MAX_ATLAS_CHUNK_GZIP)
      problems.push(
        `atlas chunk ${(gz / 1024).toFixed(1)} kB gzip is over 60 kB`,
      );
  }
  return problems;
}

let problems = [];
if (args.includes("--art")) {
  const i = args.indexOf("--art");
  const dir =
    args[i + 1] && !args[i + 1].startsWith("--")
      ? resolve(args[i + 1])
      : join(root, "src/assets/scenes/atlas");
  problems = problems.concat(checkArt(dir));
}
if (args.includes("--build")) problems = problems.concat(checkBuild());
if (!args.includes("--art") && !args.includes("--build")) {
  console.log(
    "usage: node scripts/check-atlas-budget.mjs --art [dir] | --build",
  );
  process.exit(2);
}
if (problems.length) {
  console.log("CHECK FAILED");
  for (const p of problems) console.log("  " + p);
  process.exit(1);
}
console.log("check passed");
