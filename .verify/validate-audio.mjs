// Temporary B1/B2 validator (not part of the app). Expectations are typed in
// from design §9.2 independently of the generator, so a generator mistake
// can't hide itself.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFileSync, statSync, existsSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";

const ROOT = resolve(import.meta.dirname, "..");
const PUBLIC = join(ROOT, "public", "audio");
const GENERATOR = join(ROOT, "scripts", "generate-placeholder-audio.mjs");
const RUN_A = join(ROOT, ".verify", "runA");
const RUN_B = join(ROOT, ".verify", "runB");

// design §9.2
const EXPECTED = [
  { file: "opening/gothic-ambience.wav", kind: "loop", seconds: 16, peak: 0.3 },
  { file: "opening/storm-rain.wav", kind: "loop", seconds: 10, peak: 0.25 },
  { file: "opening/wind-soft.wav", kind: "loop", seconds: 12, peak: 0.2 },
  {
    file: "opening/thunder-distant.wav",
    kind: "oneshot",
    seconds: 5,
    peak: 0.23,
  },
  { file: "opening/door-open.wav", kind: "oneshot", seconds: 2, peak: 0.2 },
  {
    file: "opening/title-reveal.wav",
    kind: "oneshot",
    seconds: 2.5,
    peak: 0.22,
  },
  { file: "intro/society-hall.wav", kind: "loop", seconds: 16, peak: 0.28 },
  { file: "intro/hearth-crackle.wav", kind: "loop", seconds: 10, peak: 0.18 },
  {
    file: "sfx/characters/morrow-chime.wav",
    kind: "oneshot",
    seconds: 0.6,
    peak: 0.2,
  },
  {
    file: "sfx/ui/button-click.wav",
    kind: "oneshot",
    seconds: 0.12,
    peak: 0.15,
  },
  {
    file: "sfx/ui/begin-adventure.wav",
    kind: "oneshot",
    seconds: 1.5,
    peak: 0.22,
  },
];

let failures = 0;
function check(label, ok, detail) {
  if (!ok) failures++;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`,
  );
}

function runGenerator(extra) {
  const r = spawnSync(process.execPath, [GENERATOR, ...extra], {
    encoding: "utf8",
  });
  return { code: r.status, out: (r.stdout ?? "") + (r.stderr ?? "") };
}

function readWav(path) {
  const buf = readFileSync(path);
  const header = {
    riff: buf.toString("ascii", 0, 4),
    riffSize: buf.readUInt32LE(4),
    wave: buf.toString("ascii", 8, 12),
    fmt: buf.toString("ascii", 12, 16),
    fmtSize: buf.readUInt32LE(16),
    format: buf.readUInt16LE(20),
    channels: buf.readUInt16LE(22),
    rate: buf.readUInt32LE(24),
    byteRate: buf.readUInt32LE(28),
    blockAlign: buf.readUInt16LE(32),
    bits: buf.readUInt16LE(34),
    data: buf.toString("ascii", 36, 40),
    dataSize: buf.readUInt32LE(40),
  };
  const count = (buf.length - 44) / 2;
  const x = new Float64Array(count);
  for (let i = 0; i < count; i++) x[i] = buf.readInt16LE(44 + i * 2) / 32767;
  return { header, x, bytes: buf.length };
}

const sha = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const rms = (x, from, to) => {
  let s = 0;
  for (let i = from; i < to; i++) s += x[i] * x[i];
  return Math.sqrt(s / (to - from));
};
const maxAbs = (x, from, to) => {
  let m = 0;
  for (let i = from; i < to; i++) m = Math.max(m, Math.abs(x[i]));
  return m;
};

// ── B1: imports only node: built-ins ──────────────────────────────────────────
console.log("\n== B1: generator ==");
const source = readFileSync(GENERATOR, "utf8");
const imports = [...source.matchAll(/^import .* from ["']([^"']+)["']/gm)].map(
  (m) => m[1],
);
check(
  "imports only node: built-ins",
  imports.length > 0 && imports.every((s) => s.startsWith("node:")),
  imports.join(", "),
);

// ── B1: header read-back on a fresh smoke run ─────────────────────────────────
rmSync(RUN_A, { recursive: true, force: true });
rmSync(RUN_B, { recursive: true, force: true });
const smoke = runGenerator(["--force", "--out", RUN_A]);
check("smoke run exits 0", smoke.code === 0, `exit ${smoke.code}`);
{
  const { header, x } = readWav(join(RUN_A, "sfx/ui/button-click.wav"));
  check(
    "smoke WAV header reads back as RIFF/WAVE PCM mono 22050 Hz 16-bit",
    header.riff === "RIFF" &&
      header.wave === "WAVE" &&
      header.fmt === "fmt " &&
      header.format === 1 &&
      header.channels === 1 &&
      header.rate === 22050 &&
      header.bits === 16 &&
      header.data === "data",
  );
  check(
    "smoke WAV data size matches sample count",
    header.dataSize === x.length * 2 &&
      header.riffSize === 36 + header.dataSize,
    `${header.dataSize} bytes, ${x.length} samples`,
  );
}

// ── B1: skip without --force, rewrite with --force ────────────────────────────
{
  const target = join(PUBLIC, "opening/storm-rain.wav");
  const before = EXPECTED.map((e) => statSync(join(PUBLIC, e.file)).mtimeMs);
  const run = runGenerator([]);
  const after = EXPECTED.map((e) => statSync(join(PUBLIC, e.file)).mtimeMs);
  const skippedLines = run.out
    .split("\n")
    .filter((l) => l.startsWith("skip")).length;
  check(
    "without --force: all 11 existing files skipped",
    run.code === 0 && skippedLines === 11,
    `${skippedLines} skipped`,
  );
  check(
    "without --force: modification times unchanged",
    before.every((t, i) => t === after[i]),
  );

  const bRun = runGenerator(["--force", "--out", RUN_B]);
  const bBefore = statSync(join(RUN_B, "opening/storm-rain.wav")).mtimeMs;
  const wait = Date.now() + 50;
  while (Date.now() < wait) {
    /* let the clock move */
  }
  const bAgain = runGenerator(["--force", "--out", RUN_B]);
  const bAfter = statSync(join(RUN_B, "opening/storm-rain.wav")).mtimeMs;
  check(
    "with --force: existing files are rewritten",
    bRun.code === 0 && bAgain.code === 0 && bAfter > bBefore,
  );
  void target;
}

// ── B2: per-file validation of the real files in public/audio ─────────────────
console.log("\n== B2: automated WAV validation (public/audio) ==");
const measured = {};
for (const e of EXPECTED) {
  const path = join(PUBLIC, e.file);
  if (!existsSync(path)) {
    check(`${e.file} exists`, false);
    continue;
  }
  const { header, x, bytes } = readWav(path);
  const n = x.length;
  const seconds = n / 22050;
  const peak = maxAbs(x, 0, n);
  measured[e.file] = peak;
  const name = e.file;
  check(
    `${name} header`,
    header.riff === "RIFF" &&
      header.wave === "WAVE" &&
      header.format === 1 &&
      header.channels === 1 &&
      header.rate === 22050 &&
      header.bits === 16 &&
      header.dataSize === n * 2,
    `${(bytes / 1024).toFixed(0)} KB`,
  );
  check(
    `${name} duration ±1%`,
    Math.abs(seconds - e.seconds) / e.seconds <= 0.01,
    `${seconds.toFixed(4)} s, target ${e.seconds} s`,
  );
  check(
    `${name} peak ±0.01 and not above target`,
    Math.abs(peak - e.peak) <= 0.01 && peak <= e.peak,
    `peak ${peak.toFixed(5)}, target ${e.peak}`,
  );

  if (e.kind === "oneshot") {
    const ms1 = Math.round(0.001 * 22050);
    check(
      `${name} starts and ends near zero (|edge| < 0.01)`,
      Math.abs(x[0]) < 0.01 && Math.abs(x[n - 1]) < 0.01,
      `first ${x[0].toFixed(5)}, last ${x[n - 1].toFixed(5)}, max first 1 ms ${maxAbs(x, 0, ms1).toFixed(5)}, max last 1 ms ${maxAbs(x, n - ms1, n).toFixed(5)}`,
    );
  } else {
    const w = Math.round(0.05 * 22050);
    const step = Math.abs(x[n - 1] - x[0]);
    const head = rms(x, 0, w);
    const tail = rms(x, n - w, n);
    const diff = Math.abs(head - tail) / Math.max(head, tail);
    // For context: the typical step between neighbouring samples inside the file.
    let typical = 0;
    for (let i = 1; i < n; i++) typical += Math.abs(x[i] - x[i - 1]);
    typical /= n - 1;
    check(
      `${name} loop seam: |last - first| < 0.02`,
      step < 0.02,
      `seam step ${step.toFixed(5)}, typical in-file step ${typical.toFixed(5)}`,
    );
    check(
      `${name} loop seam: first/last 50 ms RMS within 10%`,
      diff < 0.1,
      `head ${head.toFixed(5)}, tail ${tail.toFixed(5)}, diff ${(diff * 100).toFixed(2)}%`,
    );
  }
}

// ── B2: thunder loudness budget (design §9.2) ─────────────────────────────────
{
  const thunder = measured["opening/thunder-distant.wav"] * 0.8;
  const bed = measured["opening/gothic-ambience.wav"] * 0.7;
  check(
    "thunder playback level below the music bed",
    thunder < bed,
    `thunder ${thunder.toFixed(4)} vs bed ${bed.toFixed(4)}`,
  );
}

// ── B2: determinism: two --force runs and the real files are byte-identical ───
console.log("\n== B2: determinism (SHA-256) ==");
for (const e of EXPECTED) {
  const a = sha(join(RUN_A, e.file));
  const b = sha(join(RUN_B, e.file));
  const p = sha(join(PUBLIC, e.file));
  check(`${e.file} identical across runs`, a === b && b === p, a.slice(0, 16));
}

// ── B2: catalog paths point at files that exist ───────────────────────────────
console.log("\n== B2: catalog paths ==");
const catalog = readFileSync(
  join(ROOT, "src/core/audio/soundCatalog.ts"),
  "utf8",
);
const wavPaths = [...catalog.matchAll(/['"](\/audio\/[^'"]+\.wav)['"]/g)].map(
  (m) => m[1],
);
for (const p of wavPaths)
  check(`catalog ${p} exists`, existsSync(join(ROOT, "public", p)));
check(
  "catalog has 6 .wav entries",
  wavPaths.length === 6,
  `${wavPaths.length}`,
);

rmSync(RUN_A, { recursive: true, force: true });
rmSync(RUN_B, { recursive: true, force: true });
console.log(
  `\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`,
);
process.exit(failures === 0 ? 0 : 1);
