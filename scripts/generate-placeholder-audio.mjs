#!/usr/bin/env node
/**
 * Nevermore — placeholder audio generator (Spec 02, design §9).
 *
 * Writes soft placeholder WAV files (PCM 16-bit, mono, 22 050 Hz) for the
 * opening experience. Uses only Node built-in modules. Every random value
 * comes from a fixed seed per file, so runs are byte-for-byte repeatable.
 *
 *   npm run audio:placeholders              write only files that are missing
 *   npm run audio:placeholders -- --force   regenerate every file
 *   node scripts/generate-placeholder-audio.mjs --out <dir>   write elsewhere
 *
 * Existing files are never overwritten without --force, so final audio that
 * replaces a placeholder at the same path is safe.
 *
 * Loops: noise layers use the equal-power loop crossfade from design §9.1.
 * Tonal layers use whole numbers of cycles per loop and wrap their note tails
 * around the loop, so they repeat exactly without a crossfade (crossfading a
 * steady tone against itself causes volume swells or dips). Each finished loop
 * then starts at its smoothest point, so the seam has the smallest step.
 */

import { Buffer } from "node:buffer";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const SAMPLE_RATE = 22050;
const TWO_PI = Math.PI * 2;
const LOOP_CROSSFADE_SEC = 1.5;
const PREROLL_SEC = 2; // discarded start, so filters settle before the real audio

// ─── CLI ──────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const force = args.includes("--force");
const outFlag = args.indexOf("--out");
const scriptDir = dirname(fileURLToPath(import.meta.url));
const outRoot =
  outFlag >= 0 && args[outFlag + 1]
    ? resolve(args[outFlag + 1])
    : resolve(scriptDir, "..", "public", "audio");

// ─── Primitives ───────────────────────────────────────────────────────────────

/** Seeded PRNG (mulberry32): returns floats in [0, 1). */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const samples = (seconds) => Math.round(seconds * SAMPLE_RATE);

function whiteNoise(length, random) {
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) out[i] = random() * 2 - 1;
  return out;
}

/** One-pole low-pass filter. */
function lowPass(input, cutoffHz) {
  const a = 1 - Math.exp((-TWO_PI * cutoffHz) / SAMPLE_RATE);
  const out = new Float64Array(input.length);
  let y = 0;
  for (let i = 0; i < input.length; i++) {
    y += a * (input[i] - y);
    out[i] = y;
  }
  return out;
}

/** One-pole high-pass filter (input minus its low-pass). */
function highPass(input, cutoffHz) {
  const low = lowPass(input, cutoffHz);
  const out = new Float64Array(input.length);
  for (let i = 0; i < input.length; i++) out[i] = input[i] - low[i];
  return out;
}

function bandPass(input, lowHz, highHz) {
  return lowPass(highPass(input, lowHz), highHz);
}

/** Nearest frequency with a whole number of cycles in `length` samples. */
function wholeCycles(freq, length) {
  const cycles = Math.max(1, Math.round((freq * length) / SAMPLE_RATE));
  return (cycles * SAMPLE_RATE) / length;
}

/** 0 → 0, 1 → 1, with zero slope at both ends. */
function raisedCosine(x) {
  const c = Math.min(Math.max(x, 0), 1);
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

function peakOf(buf) {
  let peak = 0;
  for (const v of buf) peak = Math.max(peak, Math.abs(v));
  return peak;
}

function stdOf(buf) {
  let sum = 0;
  for (const v of buf) sum += v * v;
  return Math.sqrt(sum / buf.length);
}

function scaleInPlace(buf, factor) {
  for (let i = 0; i < buf.length; i++) buf[i] *= factor;
  return buf;
}

/** Scale so the largest absolute sample equals `peak`. */
function normalize(buf, peak) {
  const current = peakOf(buf);
  if (current === 0) throw new Error("Cannot normalize silence");
  return scaleInPlace(buf, peak / current);
}

/** Stretch a signal to the range [-1, 1]. */
function unitRange(buf) {
  return normalize(buf, 1);
}

/** Fade the very start and end with raised-cosine curves; edges become exactly 0. */
function applyEdges(buf, attackSec, releaseSec) {
  const attack = samples(attackSec);
  const release = samples(releaseSec);
  const n = buf.length;
  for (let i = 0; i < attack && i < n; i++) buf[i] *= raisedCosine(i / attack);
  for (let i = 0; i < release && i < n; i++)
    buf[n - 1 - i] *= raisedCosine(i / release);
  return buf;
}

/** Add `event` into `out` at `start`; anything past the end is dropped. */
function addAt(out, event, start) {
  for (let i = 0; i < event.length && start + i < out.length; i++)
    out[start + i] += event[i];
}

/** Add `event` into a loop at `start`, wrapping past the end back to the start. */
function addCircular(out, event, start) {
  for (let i = 0; i < event.length; i++)
    out[(start + i) % out.length] += event[i];
}

/**
 * A struck tone made of decaying partials: [frequency multiple, amplitude, decay seconds].
 * Starts from silence with a raised-cosine attack and tapers to exactly 0 at the end.
 */
function bellEvent(freq, partials, attackSec, lengthSec, releaseSec = 0.2) {
  const n = samples(lengthSec);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let v = 0;
    for (const [multiple, amp, decay] of partials) {
      v += amp * Math.exp(-t / decay) * Math.sin(TWO_PI * freq * multiple * t);
    }
    out[i] = v;
  }
  return applyEdges(out, attackSec, releaseSec);
}

/**
 * Equal-power loop crossfade (design §9.1). `input` holds `length + crossfade`
 * samples; the extra tail is blended into the head so the end runs straight
 * into the start.
 */
function loopCrossfade(input, length, crossfade) {
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    if (i < crossfade) {
      const theta = (Math.PI / 2) * (i / crossfade);
      out[i] = input[i] * Math.sin(theta) + input[length + i] * Math.cos(theta);
    } else {
      out[i] = input[i];
    }
  }
  return out;
}

/**
 * A loopable noise layer: white noise shaped by `shape`, with filter settling
 * time discarded, then loop-crossfaded to exactly `length` samples.
 */
function noiseLayer(length, random, shape) {
  const preroll = samples(PREROLL_SEC);
  const crossfade = samples(LOOP_CROSSFADE_SEC);
  const raw = whiteNoise(preroll + length + crossfade, random);
  const shaped = shape(raw, random).subarray(preroll);
  return loopCrossfade(shaped, length, crossfade);
}

/** A slow random wobble in [-1, 1], for gentle variation in level. */
function slowWobble(length, random, cutoffHz) {
  const raw = whiteNoise(length, random);
  return unitRange(lowPass(lowPass(raw, cutoffHz), cutoffHz));
}

/**
 * Start a seamless loop at its smoothest point: the smallest jump between
 * the last and first sample, where the 50 ms just before and just after the
 * seam have similar loudness. Rotating a seamless loop doesn't change it.
 */
function rotateToSmoothestSeam(buf) {
  const n = buf.length;
  const window = samples(0.05);
  const squares = new Float64Array(2 * n + 1);
  for (let i = 0; i < 2 * n; i++) squares[i + 1] = squares[i] + buf[i % n] ** 2;

  let best = -1;
  let bestStep = Infinity;
  for (let k = 0; k < n; k++) {
    const step = Math.abs(buf[k] - buf[(k - 1 + n) % n]);
    if (step >= bestStep) continue;
    const after = Math.sqrt((squares[k + window] - squares[k]) / window);
    const before = Math.sqrt(
      (squares[k + n] - squares[k + n - window]) / window,
    );
    const louder = Math.max(after, before, 1e-12);
    if (Math.abs(after - before) / louder > 0.05) continue;
    best = k;
    bestStep = step;
  }
  if (best < 0) throw new Error("No smooth seam found");

  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = buf[(best + i) % n];
  return out;
}

// ─── Building blocks for tones ────────────────────────────────────────────────

/** A steady tone with harmonics, phase-locked to the loop length. */
function steadyTone(length, freq, harmonics, phase) {
  const f = wholeCycles(freq, length);
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    let v = 0;
    for (const [multiple, amp] of harmonics)
      v += amp * Math.sin(TWO_PI * f * multiple * t + phase * multiple);
    out[i] = v;
  }
  return out;
}

/** Gain curve from sine LFOs with whole cycles per loop: [cycles per loop, depth, phase]. */
function loopLfo(length, base, terms) {
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    let v = base;
    for (const [cycles, depth, phase] of terms)
      v += depth * Math.sin((TWO_PI * cycles * i) / length + phase);
    out[i] = v;
  }
  return out;
}

function multiplyInPlace(buf, gain) {
  for (let i = 0; i < buf.length; i++) buf[i] *= gain[i];
  return buf;
}

function mix(length, ...layers) {
  const out = new Float64Array(length);
  for (const [layer, amount] of layers) {
    for (let i = 0; i < length; i++) out[i] += layer[i] * amount;
  }
  return out;
}

/**
 * A soft sung note: partials [multiple, amp], raised-cosine attack, gentle decay,
 * raised-cosine release ending at `endSec`. Returns a full-length buffer.
 */
function softNote(
  length,
  freq,
  startSec,
  endSec,
  partials,
  { attack = 0.02, release = 0.08, decay = 0.35 } = {},
) {
  const out = new Float64Array(length);
  const start = samples(startSec);
  const end = Math.min(samples(endSec), length);
  const attackN = samples(attack);
  const releaseN = samples(release);
  for (let i = start; i < end; i++) {
    const local = i - start;
    const t = local / SAMPLE_RATE;
    let env = raisedCosine(local / attackN) * Math.exp(-t / decay);
    const toEnd = end - 1 - i;
    if (toEnd < releaseN) env *= raisedCosine(toEnd / releaseN);
    let v = 0;
    for (const [multiple, amp] of partials)
      v += amp * Math.sin(TWO_PI * freq * multiple * t);
    out[i] = v * env;
  }
  return out;
}

// ─── Recipes (design §9.2) ────────────────────────────────────────────────────

/** Soft open-fifth drone (D2 + A2), slow tremolo, a distant soft bell every 8 s. */
function gothicAmbience(length, random) {
  const warm = [
    [1, 1],
    [2, 0.22],
    [3, 0.06],
  ];
  const drone = mix(
    length,
    [steadyTone(length, 73.42, warm, random() * TWO_PI), 1],
    [steadyTone(length, 110.0, warm, random() * TWO_PI), 0.7],
  );
  multiplyInPlace(drone, loopLfo(length, 0.82, [[2, 0.18, 0]]));
  normalize(drone, 1);

  const bell = lowPass(
    bellEvent(
      293.66,
      [
        [1, 1, 3.5],
        [2, 0.4, 2.0],
        [2.76, 0.22, 1.4],
        [5.4, 0.06, 0.6],
      ],
      0.015,
      7,
      1.0,
    ),
    2500,
  );
  normalize(bell, 0.45);
  addCircular(drone, bell, samples(2));
  addCircular(drone, bell, samples(10));

  const air = normalize(
    noiseLayer(length, random, (w) => bandPass(w, 80, 400)),
    0.12,
  );
  return mix(length, [drone, 1], [air, 1]);
}

/** Low-passed rain noise with a slight, slow random shimmer. */
function stormRain(length, random) {
  return noiseLayer(length, random, (w, r) => {
    const rain = highPass(lowPass(w, 3000), 300);
    const shimmer = slowWobble(w.length, r, 0.7);
    for (let i = 0; i < rain.length; i++) rain[i] *= 1 + 0.18 * shimmer[i];
    return rain;
  });
}

/** Band-limited noise with slow gusts. */
function windSoft(length, random) {
  const wind = noiseLayer(length, random, (w) => bandPass(w, 150, 900));
  // Gusts range from 0.2 to 1.0, with whole cycles per loop.
  return multiplyInPlace(
    wind,
    loopLfo(length, 0.6, [
      [1, 0.26, 0],
      [3, 0.14, 1.3],
    ]),
  );
}

/** Brown noise, low-passed near 250 Hz, slow 400 ms swell, ~4 s rolling decay. No crack. */
function thunderDistant(length, random) {
  const preroll = samples(PREROLL_SEC);
  const raw = whiteNoise(preroll + length, random);
  const rumble = highPass(lowPass(lowPass(raw, 250), 250), 30).subarray(
    preroll,
  );
  const roll = slowWobble(preroll + length, random, 3).subarray(preroll);
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const env = t < 0.4 ? raisedCosine(t / 0.4) : Math.exp(-(t - 0.4) / 1.1);
    out[i] = rumble[i] * (0.65 + 0.35 * roll[i]) * env;
  }
  return applyEdges(out, 0.01, 0.3);
}

/** Soft airy whoosh plus one low chime (D4). */
function doorOpen(length, random) {
  const preroll = samples(PREROLL_SEC);
  const air = bandPass(
    whiteNoise(preroll + length, random),
    200,
    1200,
  ).subarray(preroll);
  const whoosh = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    whoosh[i] = air[i] * (t < 1.8 ? Math.sin((Math.PI * t) / 1.8) ** 2 : 0);
  }
  normalize(whoosh, 0.6);

  const chime = normalize(
    bellEvent(
      293.66,
      [
        [1, 1, 1.2],
        [2, 0.3, 0.8],
        [3.01, 0.12, 0.5],
      ],
      0.012,
      1.6,
    ),
    0.7,
  );
  addAt(whoosh, chime, samples(0.35));
  return applyEdges(whoosh, 0.012, 0.15);
}

/** Rising arpeggio D4–F♯4–A4–D5 on soft bell tones. */
function titleReveal(length) {
  const out = new Float64Array(length);
  const notes = [
    [293.66, 0.02],
    [369.99, 0.2],
    [440.0, 0.38],
    [587.33, 0.56],
  ];
  for (const [freq, at] of notes) {
    const note = bellEvent(
      freq,
      [
        [1, 1, 1.4],
        [2, 0.25, 0.9],
        [3, 0.08, 0.5],
      ],
      0.015,
      1.9,
    );
    addAt(out, note, samples(at));
  }
  return applyEdges(out, 0.015, 0.2);
}

/** Warm D major pad (D–F♯–A) with a slow swell. */
function societyHall(length, random) {
  const warm = [
    [1, 1],
    [2, 0.2],
    [3, 0.07],
  ];
  const pad = mix(
    length,
    [steadyTone(length, 73.42, warm, random() * TWO_PI), 0.5],
    [steadyTone(length, 146.83, warm, random() * TWO_PI), 1.0],
    [steadyTone(length, 147.02, warm, random() * TWO_PI), 0.6],
    [steadyTone(length, 185.0, warm, random() * TWO_PI), 0.8],
    [steadyTone(length, 220.0, warm, random() * TWO_PI), 0.8],
    [steadyTone(length, 220.21, warm, random() * TWO_PI), 0.5],
  );
  multiplyInPlace(pad, loopLfo(length, 0.78, [[1, 0.22, -Math.PI / 2]]));
  normalize(pad, 1);

  const air = normalize(
    noiseLayer(length, random, (w) => bandPass(w, 100, 600)),
    0.08,
  );
  return mix(length, [pad, 1], [air, 1]);
}

/** Low warm noise plus sparse, very soft, filtered crackles. */
function hearthCrackle(length, random) {
  const bed = noiseLayer(length, random, (w) =>
    highPass(lowPass(lowPass(w, 500), 500), 60),
  );
  const bedLevel = stdOf(bed);

  const count = Math.round((length / SAMPLE_RATE) * 2.5);
  for (let c = 0; c < count; c++) {
    const duration = 0.004 + 0.008 * random();
    const n = samples(duration);
    const burst = bandPass(whiteNoise(n, random), 800, 3000);
    normalize(burst, 1);
    const edge = samples(0.002);
    const tau = duration / 3;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      let env = raisedCosine(i / edge) * Math.exp(-t / tau);
      if (n - 1 - i < edge) env *= raisedCosine((n - 1 - i) / edge);
      burst[i] *= env;
    }
    scaleInPlace(burst, bedLevel * (1.2 + 1.3 * random()));
    addCircular(bed, burst, Math.floor(random() * length));
  }
  return bed;
}

/** Two-note "hm-mm" (A4 → D5) on a hollow, breathy tone. */
function morrowChime(length, random) {
  const hollow = [
    [1, 1],
    [2, 0.05],
    [3, 0.15],
  ];
  const first = softNote(length, 440.0, 0.0, 0.3, hollow, {
    attack: 0.02,
    release: 0.08,
    decay: 0.4,
  });
  const second = softNote(length, 587.33, 0.24, 0.6, hollow, {
    attack: 0.02,
    release: 0.08,
    decay: 0.3,
  });
  const voice = mix(length, [first, 1], [second, 0.9]);

  // Breath: soft band-passed noise that follows the voice's loudness.
  const preroll = samples(PREROLL_SEC);
  const breath = bandPass(
    whiteNoise(preroll + length, random),
    1500,
    4000,
  ).subarray(preroll);
  const follow = lowPass(voice.map(Math.abs), 30);
  normalize(follow, 1);
  const breathy = new Float64Array(length);
  for (let i = 0; i < length; i++) breathy[i] = breath[i] * follow[i];
  normalize(breathy, 0.08);
  normalize(voice, 1);

  return applyEdges(mix(length, [voice, 1], [breathy, 1]), 0.01, 0.06);
}

/** Soft wooden tick: a quickly decaying woody tone and a tiny filtered burst. */
function buttonClick(length, random) {
  const out = new Float64Array(length);
  const burst = bandPass(whiteNoise(length, random), 700, 3000);
  normalize(burst, 1);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    out[i] =
      Math.sin(TWO_PI * 1100 * t) * Math.exp(-t / 0.02) +
      0.3 * Math.sin(TWO_PI * 2650 * t) * Math.exp(-t / 0.012) +
      0.5 * burst[i] * Math.exp(-t / 0.008);
  }
  // Design §9.1 requires at least a 10 ms attack on every one-shot.
  return applyEdges(out, 0.01, 0.04);
}

/** Sparkle flourish: quick, soft, rising high bell tones over a warm low D. */
function beginAdventure(length) {
  const out = new Float64Array(length);
  const sparkle = [
    [587.33, 0.0, 1.0],
    [739.99, 0.07, 0.9],
    [880.0, 0.14, 0.85],
    [1174.66, 0.21, 0.8],
    [1479.98, 0.28, 0.7],
  ];
  for (const [freq, at, amp] of sparkle) {
    const note = bellEvent(
      freq,
      [
        [1, 1, 0.6],
        [2.01, 0.2, 0.35],
      ],
      0.01,
      1.2,
    );
    addAt(out, scaleInPlace(note, amp), samples(at));
  }
  const warmth = bellEvent(
    293.66,
    [
      [1, 0.5, 1.0],
      [2, 0.1, 0.6],
    ],
    0.01,
    1.5,
  );
  addAt(out, warmth, 0);
  return applyEdges(out, 0.01, 0.15);
}

// ─── Spec 03 recipes: the Enchanted Atlas (Spec 03 design §12.3) ────────────

/**
 * Soft music-box melody in D minor pentatonic over a gentle pad, slow swell.
 * Notes wrap around the loop, so the loop repeats exactly.
 */
function atlasTheme(length, random) {
  const pad = mix(
    length,
    [
      steadyTone(
        length,
        73.42,
        [
          [1, 1],
          [2, 0.18],
        ],
        random() * TWO_PI,
      ),
      0.6,
    ],
    [
      steadyTone(
        length,
        110.0,
        [
          [1, 1],
          [2, 0.12],
        ],
        random() * TWO_PI,
      ),
      0.5,
    ],
    [
      steadyTone(
        length,
        146.83,
        [
          [1, 1],
          [2, 0.1],
        ],
        random() * TWO_PI,
      ),
      0.45,
    ],
    [steadyTone(length, 174.61, [[1, 1]], random() * TWO_PI), 0.3],
  );
  multiplyInPlace(pad, loopLfo(length, 0.8, [[1, 0.2, -Math.PI / 2]]));
  normalize(pad, 0.55);

  // D minor pentatonic: D5 F5 G5 A5 C6 D6, a gentle wandering phrase.
  const scale = [587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66];
  const phrase = [0, 2, 3, 2, 4, 3, 1, 0, 2, 3, 5, 4, 3, 2, 1, 0];
  const box = new Float64Array(length);
  const step = length / phrase.length;
  phrase.forEach((degree, i) => {
    const note = bellEvent(
      scale[degree],
      [
        [1, 1, 0.9],
        [2.76, 0.18, 0.35],
        [5.4, 0.06, 0.2],
      ],
      0.012,
      1.6,
    );
    scaleInPlace(note, 0.55 + 0.25 * random());
    addCircular(box, note, Math.round(i * step));
  });
  normalize(box, 0.45);
  return mix(length, [pad, 1], [box, 1]);
}

/** Low-passed noise with a slow swell: the dark sea. */
function seaNight(length, random) {
  const water = noiseLayer(length, random, (w) =>
    highPass(lowPass(lowPass(w, 700), 900), 50),
  );
  normalize(water, 1);
  multiplyInPlace(
    water,
    loopLfo(length, 0.72, [
      [2, 0.2, 0],
      [3, 0.08, 1.3],
    ]),
  );
  return water;
}

/** Sparse, very soft chime tones on a light breeze. */
function windChimes(length, random) {
  const breeze = normalize(
    noiseLayer(length, random, (w) => bandPass(w, 300, 1400)),
    0.35,
  );
  multiplyInPlace(breeze, loopLfo(length, 0.7, [[1, 0.25, 0.4]]));
  const chimes = new Float64Array(length);
  const notes = [1174.66, 1396.91, 1567.98, 1760.0, 2093.0];
  const count = 9;
  for (let c = 0; c < count; c++) {
    const tone = bellEvent(
      notes[Math.floor(random() * notes.length)],
      [
        [1, 1, 1.1],
        [2.4, 0.2, 0.4],
      ],
      0.015,
      2.2,
    );
    scaleInPlace(tone, 0.4 + 0.5 * random());
    addCircular(
      chimes,
      tone,
      Math.floor(((c + random() * 0.6) * length) / count),
    );
  }
  normalize(chimes, 1);
  return mix(length, [breeze, 1], [chimes, 1]);
}

/** Two soft rising bell tones: a kingdom was selected. */
function realmSelect(length) {
  const out = new Float64Array(length);
  const bell = [
    [1, 1, 0.35],
    [2.01, 0.2, 0.18],
  ];
  addAt(out, bellEvent(659.25, bell, 0.012, 0.4), 0);
  addAt(
    out,
    scaleInPlace(bellEvent(987.77, bell, 0.012, 0.36), 0.85),
    samples(0.11),
  );
  return applyEdges(out, 0.012, 0.08);
}

/** A warm swelling chord with a soft sparkle tail: entering a kingdom. */
function realmEnter(length, random) {
  const chord = mix(
    length,
    [
      softNote(
        length,
        293.66,
        0,
        1.2,
        [
          [1, 1],
          [2, 0.2],
        ],
        { attack: 0.25, release: 0.4, decay: 1.2 },
      ),
      1,
    ],
    [
      softNote(
        length,
        369.99,
        0.03,
        1.2,
        [
          [1, 1],
          [2, 0.15],
        ],
        { attack: 0.25, release: 0.4, decay: 1.1 },
      ),
      0.8,
    ],
    [
      softNote(
        length,
        440.0,
        0.06,
        1.2,
        [
          [1, 1],
          [2, 0.12],
        ],
        { attack: 0.25, release: 0.4, decay: 1.0 },
      ),
      0.7,
    ],
  );
  normalize(chord, 0.75);
  const sparkle = new Float64Array(length);
  const tops = [1174.66, 1479.98, 1760.0, 2349.32];
  tops.forEach((freq, i) => {
    const note = bellEvent(freq, [[1, 1, 0.3]], 0.01, 0.5);
    scaleInPlace(note, 0.35 + 0.15 * random());
    addAt(sparkle, note, samples(0.35 + i * 0.1));
  });
  normalize(sparkle, 0.35);
  return applyEdges(mix(length, [chord, 1], [sparkle, 1]), 0.02, 0.2);
}

/**
 * The 11 placeholder files. `seed` is fixed per file, so changing one recipe
 * never changes another file. Targets come from design §9.2.
 * Spec 03 adds five more files with seeds 1012–1016 (Spec 03 design §12.3).
 */
const RECIPES = [
  {
    file: "opening/gothic-ambience.wav",
    seconds: 16,
    peak: 0.3,
    loop: true,
    seed: 1001,
    build: gothicAmbience,
  },
  {
    file: "opening/storm-rain.wav",
    seconds: 10,
    peak: 0.25,
    loop: true,
    seed: 1002,
    build: stormRain,
  },
  {
    file: "opening/wind-soft.wav",
    seconds: 12,
    peak: 0.2,
    loop: true,
    seed: 1003,
    build: windSoft,
  },
  // Peak 0.23 × SFX volume 0.8 ≈ 0.184 effective: audible, still well below the music bed (0.21).
  {
    file: "opening/thunder-distant.wav",
    seconds: 5,
    peak: 0.23,
    loop: false,
    seed: 1004,
    build: thunderDistant,
  },
  {
    file: "opening/door-open.wav",
    seconds: 2,
    peak: 0.2,
    loop: false,
    seed: 1005,
    build: doorOpen,
  },
  {
    file: "opening/title-reveal.wav",
    seconds: 2.5,
    peak: 0.22,
    loop: false,
    seed: 1006,
    build: titleReveal,
  },
  {
    file: "intro/society-hall.wav",
    seconds: 16,
    peak: 0.28,
    loop: true,
    seed: 1007,
    build: societyHall,
  },
  {
    file: "intro/hearth-crackle.wav",
    seconds: 10,
    peak: 0.18,
    loop: true,
    seed: 1008,
    build: hearthCrackle,
  },
  {
    file: "sfx/characters/morrow-chime.wav",
    seconds: 0.6,
    peak: 0.2,
    loop: false,
    seed: 1009,
    build: morrowChime,
  },
  {
    file: "sfx/ui/button-click.wav",
    seconds: 0.12,
    peak: 0.15,
    loop: false,
    seed: 1010,
    build: buttonClick,
  },
  {
    file: "sfx/ui/begin-adventure.wav",
    seconds: 1.5,
    peak: 0.22,
    loop: false,
    seed: 1011,
    build: beginAdventure,
  },
  // Spec 03: the Enchanted Atlas. Effective levels: theme 0.28 × 0.7 = 0.196; select 0.128 and enter 0.160 stay below it.
  {
    file: "atlas/atlas-theme.wav",
    seconds: 20,
    peak: 0.28,
    loop: true,
    seed: 1012,
    build: atlasTheme,
  },
  {
    file: "atlas/sea-night.wav",
    seconds: 14,
    peak: 0.18,
    loop: true,
    seed: 1013,
    build: seaNight,
  },
  {
    file: "atlas/wind-chimes.wav",
    seconds: 18,
    peak: 0.12,
    loop: true,
    seed: 1014,
    build: windChimes,
  },
  {
    file: "sfx/ui/realm-select.wav",
    seconds: 0.5,
    peak: 0.16,
    loop: false,
    seed: 1015,
    build: realmSelect,
  },
  {
    file: "sfx/ui/realm-enter.wav",
    seconds: 1.2,
    peak: 0.2,
    loop: false,
    seed: 1016,
    build: realmEnter,
  },
];

// ─── Spec 04 recipes: shared realm sounds (Spec 04 design §9.1) ──────────────
// New files only. Existing files are skipped unless --force, so running the
// script without --force writes exactly these. Every one-shot has a 20 ms or
// longer attack. Peaks stay at or below 0.875 × the 0.28 music peak (0.245),
// so at default volumes (music 0.7, SFX 0.8) no effect is louder than music.

const PENTATONIC = [587.33, 659.25, 739.99, 880.0, 987.77]; // D5 E5 F♯5 A5 B5
const SOFT_BELL = [
  [1, 1, 0.5],
  [2.01, 0.18, 0.25],
];

/** A soft rising or falling run of bell tones, starting at 0 s. */
function bellRun(length, notes, gapSec, partials = SOFT_BELL, noteSec = 0.6) {
  const out = new Float64Array(length);
  notes.forEach((freq, i) => {
    addAt(out, bellEvent(freq, partials, 0.02, noteSec), samples(i * gapSec));
  });
  return applyEdges(out, 0.02, 0.08);
}

/** A short soft woody tone: picking up a piece. */
function realmPick(length) {
  return bellRun(
    length,
    [523.25],
    0,
    [
      [1, 1, 0.08],
      [2.4, 0.2, 0.04],
    ],
    0.22,
  );
}

/** A soft felt-and-wood settle: placing a piece. */
function realmPlace(length, random) {
  const tone = bellEvent(
    261.63,
    [
      [1, 1, 0.12],
      [2, 0.25, 0.06],
    ],
    0.02,
    0.3,
  );
  const felt = lowPass(whiteNoise(length, random), 900);
  const out = new Float64Array(length);
  addAt(out, normalize(tone, 1), 0);
  for (let i = 0; i < length; i++)
    out[i] += 0.25 * felt[i] * Math.exp(-(i / SAMPLE_RATE) / 0.05);
  return applyEdges(out, 0.02, 0.08);
}

/** A tiny rising two-note: a hint appears. */
function realmHint(length) {
  return bellRun(length, [659.25, 880.0], 0.14);
}

/** A soft swell: a reveal begins. */
function realmReveal(length) {
  const out = mix(
    length,
    [
      softNote(
        length,
        293.66,
        0,
        1.6,
        [
          [1, 1],
          [2, 0.15],
        ],
        { attack: 0.45, release: 0.5, decay: 1.6 },
      ),
      1,
    ],
    [
      softNote(length, 440.0, 0.05, 1.6, [[1, 1]], {
        attack: 0.45,
        release: 0.5,
        decay: 1.4,
      }),
      0.7,
    ],
    [
      softNote(length, 587.33, 0.1, 1.6, [[1, 1]], {
        attack: 0.45,
        release: 0.5,
        decay: 1.2,
      }),
      0.4,
    ],
  );
  return applyEdges(out, 0.02, 0.2);
}

/** A warm D major chord with no brass and no sudden onset: the finale peak. */
function realmFinale(length) {
  const warm = [
    [1, 1],
    [2, 0.18],
    [3, 0.05],
  ];
  const opts = { attack: 0.35, release: 0.8, decay: 2.2 };
  const out = mix(
    length,
    [softNote(length, 146.83, 0, 2.4, warm, opts), 0.8],
    [softNote(length, 293.66, 0.04, 2.4, warm, opts), 1],
    [softNote(length, 369.99, 0.08, 2.4, warm, opts), 0.75],
    [softNote(length, 440.0, 0.12, 2.4, warm, opts), 0.7],
  );
  return applyEdges(out, 0.02, 0.3);
}

/** One pentatonic bell note, for fireflies, bridges and bottles. */
function realmNote(index) {
  return (length) => bellRun(length, [PENTATONIC[index]], 0, SOFT_BELL, 0.85);
}

/** Wilds: a soft rising three-note sprout. */
function wildsGrow(length) {
  return bellRun(length, [587.33, 739.99, 880.0], 0.12);
}

/** Athenaeum: a soft paper turn (band-limited noise swell). */
function athenaeumPage(length, random) {
  const paper = bandPass(whiteNoise(length, random), 900, 4500);
  for (let i = 0; i < length; i++)
    paper[i] *= Math.sin((Math.PI * i) / length) ** 2;
  return applyEdges(paper, 0.03, 0.08);
}

/** Crypt: a soft wooden-metal click, rounded (20 ms attack). */
function cryptGearLock(length) {
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    out[i] =
      Math.sin(TWO_PI * 740 * t) * Math.exp(-t / 0.05) +
      0.35 * Math.sin(TWO_PI * 1480 * t) * Math.exp(-t / 0.03);
  }
  return applyEdges(out, 0.02, 0.05);
}

/** Conservatory: a gentle droplet (a short rising sine). */
function conservatoryWater(length) {
  const out = new Float64Array(length);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    phase += (TWO_PI * (600 + 900 * Math.min(t / 0.08, 1))) / SAMPLE_RATE;
    out[i] = Math.sin(phase) * Math.exp(-t / 0.09);
  }
  return applyEdges(out, 0.02, 0.06);
}

/** Atelier: a soft wooden snap. */
function atelierSnap(length) {
  return bellRun(
    length,
    [880.0, 659.25],
    0.06,
    [
      [1, 1, 0.06],
      [2.7, 0.15, 0.03],
    ],
    0.2,
  );
}

/** Hearth: a warm, soft chime. */
function hearthGlow(length) {
  return bellRun(
    length,
    [440.0, 554.37],
    0.1,
    [
      [1, 1, 0.7],
      [2, 0.12, 0.3],
    ],
    1.0,
  );
}

/** A fitting attempt: two soft bell notes. */
function feedbackCorrect(length) {
  return bellRun(length, [880.0, 1174.66], 0.12);
}

/** "Not yet": a soft low tone, never a buzzer. Low-passed, so nothing sharp. */
function feedbackIncorrect(length) {
  const tone = softNote(
    length,
    196.0,
    0,
    length / SAMPLE_RATE,
    [
      [1, 1],
      [2, 0.08],
    ],
    {
      attack: 0.06,
      release: 0.2,
      decay: 0.5,
    },
  );
  return applyEdges(lowPass(lowPass(tone, 1200), 1200), 0.04, 0.2);
}

/** "Let's do it together": three gentle rising notes. */
function feedbackEncouragement(length) {
  return bellRun(length, [587.33, 659.25, 739.99], 0.16);
}

/** An activity is complete: a soft arpeggio over a warm low note. */
function feedbackChallengeComplete(length) {
  const out = bellRun(
    length,
    [587.33, 739.99, 880.0, 1174.66],
    0.13,
    SOFT_BELL,
    0.9,
  );
  addAt(
    out,
    scaleInPlace(bellEvent(293.66, [[1, 0.6, 1.0]], 0.02, 1.4), 0.6),
    0,
  );
  return applyEdges(out, 0.02, 0.15);
}

RECIPES.push(
  {
    file: "sfx/realm/pick.wav",
    seconds: 0.25,
    peak: 0.12,
    loop: false,
    seed: 1017,
    build: realmPick,
  },
  {
    file: "sfx/realm/place.wav",
    seconds: 0.35,
    peak: 0.14,
    loop: false,
    seed: 1018,
    build: realmPlace,
  },
  {
    file: "sfx/realm/hint.wav",
    seconds: 0.6,
    peak: 0.12,
    loop: false,
    seed: 1019,
    build: realmHint,
  },
  {
    file: "sfx/realm/reveal.wav",
    seconds: 1.8,
    peak: 0.18,
    loop: false,
    seed: 1020,
    build: realmReveal,
  },
  {
    file: "sfx/realm/finale.wav",
    seconds: 2.6,
    peak: 0.2,
    loop: false,
    seed: 1021,
    build: realmFinale,
  },
  {
    file: "sfx/realm/note-1.wav",
    seconds: 0.9,
    peak: 0.14,
    loop: false,
    seed: 1022,
    build: realmNote(0),
  },
  {
    file: "sfx/realm/note-2.wav",
    seconds: 0.9,
    peak: 0.14,
    loop: false,
    seed: 1023,
    build: realmNote(1),
  },
  {
    file: "sfx/realm/note-3.wav",
    seconds: 0.9,
    peak: 0.14,
    loop: false,
    seed: 1024,
    build: realmNote(2),
  },
  {
    file: "sfx/realm/note-4.wav",
    seconds: 0.9,
    peak: 0.14,
    loop: false,
    seed: 1025,
    build: realmNote(3),
  },
  {
    file: "sfx/realm/note-5.wav",
    seconds: 0.9,
    peak: 0.14,
    loop: false,
    seed: 1026,
    build: realmNote(4),
  },
  {
    file: "sfx/realm/wilds-grow.wav",
    seconds: 0.9,
    peak: 0.14,
    loop: false,
    seed: 1027,
    build: wildsGrow,
  },
  {
    file: "sfx/realm/athenaeum-page.wav",
    seconds: 0.5,
    peak: 0.1,
    loop: false,
    seed: 1028,
    build: athenaeumPage,
  },
  {
    file: "sfx/realm/crypt-gear-lock.wav",
    seconds: 0.25,
    peak: 0.12,
    loop: false,
    seed: 1029,
    build: cryptGearLock,
  },
  {
    file: "sfx/realm/conservatory-water.wav",
    seconds: 0.4,
    peak: 0.12,
    loop: false,
    seed: 1030,
    build: conservatoryWater,
  },
  {
    file: "sfx/realm/atelier-snap.wav",
    seconds: 0.3,
    peak: 0.12,
    loop: false,
    seed: 1031,
    build: atelierSnap,
  },
  {
    file: "sfx/realm/hearth-glow.wav",
    seconds: 1.2,
    peak: 0.14,
    loop: false,
    seed: 1032,
    build: hearthGlow,
  },
  {
    file: "sfx/feedback/correct-answer.wav",
    seconds: 0.7,
    peak: 0.16,
    loop: false,
    seed: 1033,
    build: feedbackCorrect,
  },
  {
    file: "sfx/feedback/incorrect-answer.wav",
    seconds: 0.6,
    peak: 0.1,
    loop: false,
    seed: 1034,
    build: feedbackIncorrect,
  },
  {
    file: "sfx/feedback/encouragement.wav",
    seconds: 0.9,
    peak: 0.14,
    loop: false,
    seed: 1035,
    build: feedbackEncouragement,
  },
  {
    file: "sfx/feedback/challenge-complete.wav",
    seconds: 1.4,
    peak: 0.18,
    loop: false,
    seed: 1036,
    build: feedbackChallengeComplete,
  },
);

// ─── Spec 04 recipes: the Whispering Wilds (Spec 04 design §5.1, §9.1) ───────
// Music peaks at 0.28 like the Atlas theme; the two ambience beds sit lower.
// The optional third layer (golden chimes) is not generated: it needs a
// listening test first (task 2.10).

/** A gentle music box in G major pentatonic over a low, breathy woodwind drone. */
function wildsTheme(length, random) {
  const drone = mix(
    length,
    [
      steadyTone(
        length,
        98.0,
        [
          [1, 1],
          [2, 0.3],
          [3, 0.08],
        ],
        random() * TWO_PI,
      ),
      0.6,
    ],
    [
      steadyTone(
        length,
        146.83,
        [
          [1, 1],
          [2, 0.15],
        ],
        random() * TWO_PI,
      ),
      0.4,
    ],
  );
  multiplyInPlace(
    drone,
    loopLfo(length, 0.75, [
      [1, 0.2, -Math.PI / 2],
      [2, 0.06, 0.4],
    ]),
  );
  const breath = normalize(
    noiseLayer(length, random, (w) => bandPass(w, 180, 700)),
    0.12,
  );
  normalize(drone, 0.5);

  // G A B D E (G major pentatonic), a slow rising-and-falling phrase.
  const scale = [783.99, 880.0, 987.77, 1174.66, 1318.51, 1567.98];
  const phrase = [0, 2, 3, 2, 4, 3, 2, 1, 0, 1, 3, 5, 4, 3, 1, 0];
  const box = new Float64Array(length);
  const step = length / phrase.length;
  phrase.forEach((degree, i) => {
    const note = bellEvent(
      scale[degree],
      [
        [1, 1, 1.0],
        [2.76, 0.16, 0.35],
        [5.4, 0.05, 0.2],
      ],
      0.015,
      1.7,
    );
    scaleInPlace(note, 0.5 + 0.25 * random());
    addCircular(box, note, Math.round(i * step));
  });
  normalize(box, 0.42);
  return mix(length, [drone, 1], [breath, 1], [box, 1]);
}

/** Wind moving through leaves: soft band noise with slow gusts. */
function wildsWindLeaves(length, random) {
  const rustle = noiseLayer(length, random, (w) => bandPass(w, 500, 2600));
  normalize(rustle, 1);
  multiplyInPlace(
    rustle,
    loopLfo(length, 0.6, [
      [1, 0.25, 0],
      [3, 0.1, 1.1],
    ]),
  );
  return rustle;
}

/** A distant forest: a low hush with a few very soft night insects. */
function wildsForestDistant(length, random) {
  const hush = normalize(
    noiseLayer(length, random, (w) => highPass(lowPass(w, 380), 40)),
    0.8,
  );
  multiplyInPlace(hush, loopLfo(length, 0.8, [[2, 0.12, 0.3]]));
  const insects = new Float64Array(length);
  const count = 10;
  for (let c = 0; c < count; c++) {
    const chirp = bellEvent(
      2200 + random() * 300,
      [[1, 1, 0.05]],
      0.02,
      0.12,
      0.05,
    );
    scaleInPlace(chirp, 0.12 + 0.1 * random());
    addCircular(
      insects,
      chirp,
      Math.floor(((c + random() * 0.7) * length) / count),
    );
  }
  return mix(length, [hush, 1], [insects, 1]);
}

RECIPES.push(
  {
    file: "music/whispering-wilds.wav",
    seconds: 20,
    peak: 0.28,
    loop: true,
    seed: 1037,
    build: wildsTheme,
  },
  {
    file: "ambience/whispering-wilds/wind-leaves.wav",
    seconds: 14,
    peak: 0.16,
    loop: true,
    seed: 1038,
    build: wildsWindLeaves,
  },
  {
    file: "ambience/whispering-wilds/forest-distant.wav",
    seconds: 16,
    peak: 0.12,
    loop: true,
    seed: 1039,
    build: wildsForestDistant,
  },
);

// ─── Spec 04 recipes: the Midnight Athenaeum (design §5.2, §9.1) ────────────
// One music loop and one quiet bed (the one-bed decision). No ticking: a
// steady tick can read as a heartbeat (child-safety.md).

/** A slow, soft harpsichord-like phrase in D minor pentatonic over a string pad. */
function athenaeumTheme(length, random) {
  const pad = mix(
    length,
    [
      steadyTone(
        length,
        146.83,
        [
          [1, 1],
          [2, 0.22],
          [3, 0.06],
        ],
        random() * TWO_PI,
      ),
      0.5,
    ],
    [
      steadyTone(
        length,
        220.0,
        [
          [1, 1],
          [2, 0.12],
        ],
        random() * TWO_PI,
      ),
      0.35,
    ],
    [
      steadyTone(
        length,
        174.61,
        [
          [1, 1],
          [2, 0.1],
        ],
        random() * TWO_PI,
      ),
      0.25,
    ],
  );
  multiplyInPlace(
    pad,
    loopLfo(length, 0.7, [
      [1, 0.22, -Math.PI / 2],
      [2, 0.08, 0.9],
    ]),
  );
  normalize(pad, 0.42);
  // D F G A C D: a calm phrase with plenty of space between notes.
  const scale = [587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66];
  const phrase = [0, 2, 3, 1, 2, 0, 3, 4, 3, 2, 1, 0];
  const pluck = new Float64Array(length);
  const step = length / phrase.length;
  phrase.forEach((degree, i) => {
    const note = bellEvent(
      scale[degree],
      [
        [1, 1, 0.9],
        [2, 0.35, 0.45],
        [3, 0.12, 0.25],
      ],
      0.02,
      1.4,
    );
    scaleInPlace(note, 0.45 + 0.2 * random());
    addCircular(pluck, note, Math.round(i * step));
  });
  normalize(pluck, 0.4);
  return mix(length, [pad, 1], [pluck, 1]);
}

/** The quiet air of a big old room: a low, soft hush with a very slow swell. */
function athenaeumRoomTone(length, random) {
  const hush = noiseLayer(length, random, (w) => highPass(lowPass(w, 520), 60));
  normalize(hush, 1);
  multiplyInPlace(hush, loopLfo(length, 0.8, [[1, 0.12, 0.2]]));
  return hush;
}

RECIPES.push(
  {
    file: "music/midnight-athenaeum.wav",
    seconds: 20,
    peak: 0.28,
    loop: true,
    seed: 1041,
    build: athenaeumTheme,
  },
  {
    file: "ambience/midnight-athenaeum/room-tone.wav",
    seconds: 14,
    peak: 0.12,
    loop: true,
    seed: 1042,
    build: athenaeumRoomTone,
  },
);

// ─── Spec 04 recipes: the Clockwork Crypt (design §5.3, §9.1, task 4.10) ─────
// One music loop and exactly two ambience layers (gears-turning, steam-and-hum).
// No ticking layer, no steady beat, no creaks and no heartbeat-like thump
// (child-safety.md): the pizzicato notes fall at uneven times, and the
// machinery is a smooth hum with no transients.

/** A slow music-box phrase over a low cello-like pad, with soft, uneven pizzicato (no ticking beat). */
function cryptTheme(length, random) {
  const pad = mix(
    length,
    [
      steadyTone(
        length,
        98.0,
        [
          [1, 1],
          [2, 0.3],
          [3, 0.1],
        ],
        random() * TWO_PI,
      ),
      0.55,
    ],
    [
      steadyTone(
        length,
        146.83,
        [
          [1, 1],
          [2, 0.15],
        ],
        random() * TWO_PI,
      ),
      0.3,
    ],
  );
  multiplyInPlace(
    pad,
    loopLfo(length, 0.7, [
      [1, 0.2, -Math.PI / 2],
      [2, 0.06, 0.4],
    ]),
  );
  normalize(pad, 0.4);
  // G major pentatonic, music-box register, with plenty of space between notes.
  const box = [783.99, 880.0, 987.77, 1174.66, 1318.51];
  const phrase = [0, 2, 4, 3, 1, 2, 0, 3, 2, 1];
  const music = new Float64Array(length);
  const step = length / phrase.length;
  phrase.forEach((degree, i) => {
    const note = bellEvent(
      box[degree],
      [
        [1, 1, 1.2],
        [3, 0.18, 0.4],
      ],
      0.015,
      1.6,
    );
    scaleInPlace(note, 0.4 + 0.2 * random());
    addCircular(music, note, Math.round(i * step));
  });
  normalize(music, 0.32);
  // Low pizzicato at uneven offsets, so nothing forms a steady tick.
  const pizz = new Float64Array(length);
  const offsets = [0.07, 0.29, 0.41, 0.66, 0.83];
  offsets.forEach((at, i) => {
    const note = bellEvent(
      [196.0, 246.94, 220.0, 293.66, 196.0][i],
      [
        [1, 1, 0.5],
        [2, 0.2, 0.25],
      ],
      0.02,
      0.6,
    );
    scaleInPlace(note, 0.5);
    addCircular(pizz, note, Math.round(at * length));
  });
  normalize(pizz, 0.22);
  return mix(length, [pad, 1], [music, 1], [pizz, 1]);
}

/** Warm machinery far away: low, smooth hum tones and a soft rumble, slowly breathing. */
function cryptGearsTurning(length, random) {
  const hum = mix(
    length,
    [
      steadyTone(
        length,
        55.0,
        [
          [1, 1],
          [2, 0.4],
          [3, 0.12],
        ],
        random() * TWO_PI,
      ),
      0.6,
    ],
    [
      steadyTone(
        length,
        82.41,
        [
          [1, 1],
          [2, 0.2],
        ],
        random() * TWO_PI,
      ),
      0.3,
    ],
  );
  normalize(hum, 1);
  const rumble = noiseLayer(length, random, (w) =>
    highPass(lowPass(w, 260), 40),
  );
  normalize(rumble, 0.5);
  const bed = mix(length, [hum, 0.7], [rumble, 0.3]);
  multiplyInPlace(bed, loopLfo(length, 0.85, [[1, 0.1, 0.3]]));
  return bed;
}

/** Distant steam and a soft electrical hum: slow band-limited swells, no hiss bursts. */
function cryptSteamAndHum(length, random) {
  const steam = noiseLayer(length, random, (w) =>
    highPass(lowPass(w, 1800), 300),
  );
  normalize(steam, 1);
  multiplyInPlace(
    steam,
    loopLfo(length, 0.55, [
      [1, 0.3, 0.1],
      [3, 0.1, 1.2],
    ]),
  );
  const hum = steadyTone(
    length,
    110.0,
    [
      [1, 1],
      [2, 0.25],
    ],
    random() * TWO_PI,
  );
  normalize(hum, 0.35);
  return mix(length, [steam, 0.6], [hum, 0.4]);
}

RECIPES.push(
  {
    file: "music/clockwork-crypt.wav",
    seconds: 20,
    peak: 0.28,
    loop: true,
    seed: 1051,
    build: cryptTheme,
  },
  {
    file: "ambience/clockwork-crypt/gears-turning.wav",
    seconds: 14,
    peak: 0.12,
    loop: true,
    seed: 1052,
    build: cryptGearsTurning,
  },
  {
    file: "ambience/clockwork-crypt/steam-and-hum.wav",
    seconds: 16,
    peak: 0.1,
    loop: true,
    seed: 1053,
    build: cryptSteamAndHum,
  },
);

// ─── Spec 04 recipes: the Thornveil Conservatory (design §5.4, §9.1, task 5.10) ──
// One music loop and the two configured ambience layers (birdsong, water-gentle);
// only the first plays (the one-bed decision). The restored layer
// (night-bloom-shimmer) is not generated: it needs the four-condition listening
// test of design 9.1 first. No sudden sounds: every event has a soft attack.

/** A soft harp-and-celesta phrase in G major pentatonic over a warm, slow pad. */
function thornveilTheme(length, random) {
  const pad = mix(
    length,
    [
      steadyTone(
        length,
        196.0,
        [
          [1, 1],
          [2, 0.18],
          [3, 0.05],
        ],
        random() * TWO_PI,
      ),
      0.45,
    ],
    [
      steadyTone(
        length,
        293.66,
        [
          [1, 1],
          [2, 0.1],
        ],
        random() * TWO_PI,
      ),
      0.3,
    ],
    [
      steadyTone(
        length,
        246.94,
        [
          [1, 1],
          [2, 0.08],
        ],
        random() * TWO_PI,
      ),
      0.22,
    ],
  );
  multiplyInPlace(
    pad,
    loopLfo(length, 0.7, [
      [1, 0.2, -Math.PI / 2],
      [3, 0.06, 0.4],
    ]),
  );
  normalize(pad, 0.4);
  // G A B D E G: a calm harp phrase with space between notes.
  const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
  const phrase = [0, 2, 3, 4, 3, 1, 2, 0, 3, 5, 4, 2];
  const harp = new Float64Array(length);
  const step = length / phrase.length;
  phrase.forEach((degree, i) => {
    const note = bellEvent(
      scale[degree],
      [
        [1, 1, 1.1],
        [2, 0.3, 0.5],
        [3, 0.08, 0.3],
      ],
      0.015,
      1.6,
    );
    scaleInPlace(note, 0.45 + 0.2 * random());
    addCircular(harp, note, Math.round(i * step));
  });
  normalize(harp, 0.38);
  // A few high celesta tones, an octave up, on the off-beats.
  const celesta = new Float64Array(length);
  [1, 5, 9].forEach((i, k) => {
    const note = bellEvent(
      scale[(k * 2 + 3) % scale.length] * 2,
      [
        [1, 1, 0.8],
        [4, 0.15, 0.2],
      ],
      0.02,
      1.2,
    );
    scaleInPlace(note, 0.35 + 0.15 * random());
    addCircular(celesta, note, Math.round((i + 0.5) * step));
  });
  normalize(celesta, 0.2);
  return mix(length, [pad, 1], [harp, 1], [celesta, 1]);
}

/** A night garden: a soft hush, distant gentle bird whistles and a few very soft insects. */
function thornveilBirdsong(length, random) {
  const hush = normalize(
    noiseLayer(length, random, (w) => highPass(lowPass(w, 420), 50)),
    0.7,
  );
  multiplyInPlace(hush, loopLfo(length, 0.8, [[2, 0.1, 0.6]]));
  const birds = new Float64Array(length);
  const calls = 6;
  for (let c = 0; c < calls; c++) {
    // A soft two-note falling whistle, far away.
    const high = 1800 + random() * 400;
    const call = new Float64Array(samples(0.7));
    addAt(call, bellEvent(high, [[1, 1, 0.12]], 0.04, 0.25, 0.1), 0);
    addAt(
      call,
      bellEvent(high * 0.84, [[1, 1, 0.15]], 0.04, 0.3, 0.12),
      samples(0.28),
    );
    scaleInPlace(call, 0.18 + 0.1 * random());
    addCircular(
      birds,
      call,
      Math.floor(((c + random() * 0.6) * length) / calls),
    );
  }
  const insects = new Float64Array(length);
  const chirps = 8;
  for (let c = 0; c < chirps; c++) {
    const chirp = bellEvent(
      2600 + random() * 300,
      [[1, 1, 0.05]],
      0.02,
      0.1,
      0.05,
    );
    scaleInPlace(chirp, 0.06 + 0.05 * random());
    addCircular(
      insects,
      chirp,
      Math.floor(((c + random() * 0.7) * length) / chirps),
    );
  }
  return mix(length, [hush, 1], [birds, 1], [insects, 1]);
}

/** A gentle water trickle: soft band-limited noise that breathes, with a few round droplets. */
function thornveilWaterGentle(length, random) {
  const trickle = normalize(
    noiseLayer(length, random, (w) => bandPass(w, 400, 2400)),
    0.6,
  );
  multiplyInPlace(
    trickle,
    loopLfo(length, 0.7, [
      [3, 0.12, 0.2],
      [5, 0.06, 1.1],
    ]),
  );
  const drops = new Float64Array(length);
  const count = 7;
  for (let c = 0; c < count; c++) {
    const drop = bellEvent(
      900 + random() * 500,
      [[1, 1, 0.08]],
      0.01,
      0.16,
      0.08,
    );
    scaleInPlace(drop, 0.12 + 0.08 * random());
    addCircular(
      drops,
      drop,
      Math.floor(((c + random() * 0.7) * length) / count),
    );
  }
  return mix(length, [trickle, 1], [drops, 1]);
}

RECIPES.push(
  {
    file: "music/thornveil-conservatory.wav",
    seconds: 20,
    peak: 0.28,
    loop: true,
    seed: 1061,
    build: thornveilTheme,
  },
  {
    file: "ambience/thornveil-conservatory/birdsong.wav",
    seconds: 16,
    peak: 0.12,
    loop: true,
    seed: 1062,
    build: thornveilBirdsong,
  },
  {
    file: "ambience/thornveil-conservatory/water-gentle.wav",
    seconds: 14,
    peak: 0.1,
    loop: true,
    seed: 1063,
    build: thornveilWaterGentle,
  },
);

// ─── Spec 04 PA1: the Peculiar Atelier entrance "The Living Brushes" (design §5.5.1) ──────────
// Five cues on the SFX channel; four are new here and `realm.reveal` is reused. Each is at most
// 2 s, peaks well below the music bed, and starts softly. Mysterious and mischievous, never
// frightening: no voices, no screams, no creaks, no sharp slaps.

/**
 * One short voiced-sounding tone for the chuckle motif: a warm reed-like tone with a tiny dip
 * in pitch, a soft 20 ms attack and a quick decay. Musical, not an imitation of a voice.
 */
function chuckleBurst(freq, seconds, dip) {
  const n = samples(seconds);
  const out = new Float64Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    phase += (TWO_PI * freq * (1 - dip * (t / seconds))) / SAMPLE_RATE;
    const tone =
      Math.sin(phase) + 0.25 * Math.sin(2 * phase) + 0.1 * Math.sin(3 * phase);
    const env =
      raisedCosine(t / 0.02) *
      raisedCosine((seconds - t) / 0.04) *
      Math.exp(-t / 0.12);
    out[i] = tone * env;
  }
  return out;
}

/**
 * The temporary chuckle (owner decision): a playful "heh-heh-heh-hee" motif on soft reed tones,
 * stepping down and then up, with a light echo tail of under 1 s. It does not imitate a child's
 * laugh; a recorded or licensed sound may replace it later at the same path.
 */
function atelierChuckle(length) {
  const dry = new Float64Array(length);
  const notes = [
    [392.0, 0.03, 0.1],
    [369.99, 0.2, 0.1],
    [349.23, 0.37, 0.1],
    [523.25, 0.56, 0.16],
  ];
  for (const [freq, at, seconds] of notes)
    addAt(dry, chuckleBurst(freq, seconds, 0.02), samples(at));
  const soft = lowPass(lowPass(dry, 2600), 2600);
  const out = mix(length, [soft, 1]);
  // The echo: three later, darker and quieter copies (the tail ends before 1.5 s).
  const taps = [
    [0.24, 0.36, 1600],
    [0.48, 0.17, 1100],
    [0.72, 0.07, 800],
  ];
  for (const [delay, gain, cutoff] of taps) {
    const echo = scaleInPlace(lowPass(soft, cutoff), gain);
    addAt(out, echo.subarray(0, length - samples(delay)), samples(delay));
  }
  return applyEdges(out, 0.02, 0.1);
}

/**
 * A dry, papery bristle swish with small scritches inside it. The 300 ms fade-in makes the
 * entrance's first sound start softly (no sudden start).
 */
function atelierBristle(length, random) {
  const paper = lowPass(bandPass(whiteNoise(length, random), 1800, 5200), 5000);
  const scritch = new Float64Array(length);
  const bump = samples(0.025);
  for (let b = 0; b < 12; b++) {
    const start = Math.floor(random() * (length - bump));
    for (let i = 0; i < bump; i++)
      scritch[start + i] += Math.sin((Math.PI * i) / bump) ** 2;
  }
  for (let i = 0; i < length; i++)
    paper[i] *= 0.45 + 0.55 * Math.min(1, scritch[i]);
  return applyEdges(paper, 0.3, 0.25);
}

/** A soft, thick, rounded wet splash: a dark noise body, a low "blub" and two tiny droplets. */
function atelierSplash(length, random) {
  const body = highPass(
    lowPass(lowPass(whiteNoise(length, random), 1400), 1400),
    120,
  );
  const out = new Float64Array(length);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const bodyEnv = raisedCosine(t / 0.025) * Math.exp(-t / 0.14);
    phase += (TWO_PI * (150 + 170 * Math.exp(-t / 0.05))) / SAMPLE_RATE;
    const blub = Math.sin(phase) * raisedCosine(t / 0.02) * Math.exp(-t / 0.09);
    out[i] = body[i] * bodyEnv * 2.2 + blub * 0.6;
  }
  for (let d = 0; d < 2; d++) {
    const drop = bellEvent(
      700 + random() * 400,
      [[1, 1, 0.05]],
      0.02,
      0.12,
      0.06,
    );
    addAt(
      out,
      scaleInPlace(drop, 0.15),
      samples(0.2 + d * 0.14 + random() * 0.05),
    );
  }
  return applyEdges(out, 0.025, 0.12);
}

/** A small wet drip: a short rising droplet tone with a soft round decay. */
function atelierDrip(length) {
  const out = new Float64Array(length);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    phase += (TWO_PI * (450 + 550 * Math.min(t / 0.06, 1))) / SAMPLE_RATE;
    out[i] = Math.sin(phase) * Math.exp(-t / 0.07);
  }
  return applyEdges(out, 0.02, 0.1);
}

// ─── Spec 04 Phase 6: the Peculiar Atelier hub (design §5.5, task 6.10) ───────────────────────
// One music loop and the two configured ambience layers (mechanical-whirrs, magic-sparkles);
// only the first plays (the one-bed decision, design 9.1). No third layer. Soft attacks only.

/** A playful pizzicato-and-accordion loop in C major, a little faster than the other realms. */
function atelierTheme(length, random) {
  // The accordion: a soft reedy chord that breathes in and out.
  const chord = mix(
    length,
    [
      steadyTone(
        length,
        261.63,
        [
          [1, 1],
          [2, 0.35],
          [3, 0.2],
          [4, 0.08],
        ],
        random() * TWO_PI,
      ),
      0.4,
    ],
    [
      steadyTone(
        length,
        329.63,
        [
          [1, 1],
          [2, 0.3],
          [3, 0.15],
        ],
        random() * TWO_PI,
      ),
      0.3,
    ],
    [
      steadyTone(
        length,
        392.0,
        [
          [1, 1],
          [2, 0.25],
          [3, 0.1],
        ],
        random() * TWO_PI,
      ),
      0.26,
    ],
  );
  multiplyInPlace(
    chord,
    loopLfo(length, 0.62, [
      [8, 0.22, -Math.PI / 2],
      [2, 0.08, 0.3],
    ]),
  );
  normalize(chord, 0.34);
  // The pizzicato: short plucked notes, a bouncy phrase with rests.
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const phrase = [0, 2, 4, 2, 3, -1, 1, 3, 5, 3, 2, -1, 0, 4, 3, 1];
  const plucks = new Float64Array(length);
  const step = length / phrase.length;
  phrase.forEach((degree, i) => {
    if (degree < 0) return;
    const note = bellEvent(
      scale[degree],
      [
        [1, 1, 0.18],
        [2, 0.25, 0.08],
      ],
      0.008,
      0.45,
      0.12,
    );
    scaleInPlace(note, 0.5 + 0.2 * random());
    addCircular(plucks, note, Math.round(i * step));
  });
  normalize(plucks, 0.4);
  // A soft low bass pluck on each half-bar.
  const bass = new Float64Array(length);
  [0, 4, 8, 12].forEach((i, k) => {
    const note = bellEvent(
      k % 2 ? 196.0 : 130.81,
      [
        [1, 1, 0.4],
        [2, 0.2, 0.2],
      ],
      0.02,
      0.8,
      0.2,
    );
    scaleInPlace(note, 0.5);
    addCircular(bass, note, Math.round(i * step));
  });
  normalize(bass, 0.26);
  return mix(length, [chord, 1], [plucks, 1], [bass, 1]);
}

/** Gentle workshop clinks and a distant airship hum (design §5.5), never a steady tick. */
function atelierMechanicalWhirrs(length, random) {
  const hum = normalize(
    noiseLayer(length, random, (w) =>
      highPass(lowPass(lowPass(w, 260), 260), 40),
    ),
    0.6,
  );
  multiplyInPlace(
    hum,
    loopLfo(length, 0.75, [
      [1, 0.15, 0.2],
      [3, 0.06, 1.3],
    ]),
  );
  const whirr = steadyTone(
    length,
    110.0,
    [
      [1, 1],
      [2, 0.3],
    ],
    random() * TWO_PI,
  );
  multiplyInPlace(whirr, loopLfo(length, 0.5, [[2, 0.4, 0.4]]));
  normalize(whirr, 0.18);
  // A few soft metal clinks at uneven times, so nothing reads as a tick.
  const clinks = new Float64Array(length);
  const count = 7;
  for (let c = 0; c < count; c++) {
    const clink = bellEvent(
      1200 + random() * 900,
      [
        [1, 1, 0.09],
        [2.7, 0.2, 0.04],
      ],
      0.02,
      0.3,
      0.12,
    );
    scaleInPlace(clink, 0.1 + 0.08 * random());
    addCircular(
      clinks,
      clink,
      Math.floor(((c + random() * 0.8) * length) / count),
    );
  }
  return mix(length, [hum, 1], [whirr, 1], [clinks, 1]);
}

/** A sparse, very soft shimmer of high bell tones (configured; not played under the one-bed rule). */
function atelierMagicSparkles(length, random) {
  const air = normalize(
    noiseLayer(length, random, (w) => bandPass(w, 2000, 6000)),
    0.15,
  );
  const sparkles = new Float64Array(length);
  const count = 10;
  for (let c = 0; c < count; c++) {
    const s = bellEvent(
      1760 + random() * 1200,
      [
        [1, 1, 0.4],
        [2, 0.1, 0.2],
      ],
      0.03,
      0.8,
      0.3,
    );
    scaleInPlace(s, 0.15 + 0.1 * random());
    addCircular(
      sparkles,
      s,
      Math.floor(((c + random() * 0.7) * length) / count),
    );
  }
  return mix(length, [air, 1], [sparkles, 1]);
}

RECIPES.push(
  {
    file: "music/peculiar-atelier.wav",
    seconds: 16,
    peak: 0.28,
    loop: true,
    seed: 1075,
    build: atelierTheme,
  },
  {
    file: "ambience/peculiar-atelier/mechanical-whirrs.wav",
    seconds: 14,
    peak: 0.12,
    loop: true,
    seed: 1076,
    build: atelierMechanicalWhirrs,
  },
  {
    file: "ambience/peculiar-atelier/magic-sparkles.wav",
    seconds: 12,
    peak: 0.1,
    loop: true,
    seed: 1077,
    build: atelierMagicSparkles,
  },
);

RECIPES.push(
  {
    file: "sfx/realm/atelier-chuckle.wav",
    seconds: 1.7,
    peak: 0.16,
    loop: false,
    seed: 1071,
    build: atelierChuckle,
  },
  {
    file: "sfx/realm/atelier-bristle.wav",
    seconds: 0.9,
    peak: 0.1,
    loop: false,
    seed: 1072,
    build: atelierBristle,
  },
  {
    file: "sfx/realm/atelier-splash.wav",
    seconds: 0.7,
    peak: 0.14,
    loop: false,
    seed: 1073,
    build: atelierSplash,
  },
  {
    file: "sfx/realm/atelier-drip.wav",
    seconds: 0.5,
    peak: 0.08,
    loop: false,
    seed: 1074,
    build: atelierDrip,
  },
);

// ─── WAV encoding ─────────────────────────────────────────────────────────────

/**
 * PCM 16-bit mono WAV. Samples are truncated toward zero, so no sample can
 * exceed the normalized peak.
 */
function encodeWav(buf) {
  const dataBytes = buf.length * 2;
  const out = Buffer.alloc(44 + dataBytes);
  out.write("RIFF", 0, "ascii");
  out.writeUInt32LE(36 + dataBytes, 4);
  out.write("WAVE", 8, "ascii");
  out.write("fmt ", 12, "ascii");
  out.writeUInt32LE(16, 16); // fmt chunk size
  out.writeUInt16LE(1, 20); // PCM
  out.writeUInt16LE(1, 22); // mono
  out.writeUInt32LE(SAMPLE_RATE, 24);
  out.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  out.writeUInt16LE(2, 32); // block align
  out.writeUInt16LE(16, 34); // bits per sample
  out.write("data", 36, "ascii");
  out.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < buf.length; i++) {
    const v = Math.max(-1, Math.min(1, buf[i]));
    out.writeInt16LE(Math.trunc(v * 32767), 44 + i * 2);
  }
  return out;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

let written = 0;
let skipped = 0;
for (const recipe of RECIPES) {
  const target = join(outRoot, recipe.file);
  if (!force && existsSync(target)) {
    console.log(`skip   ${recipe.file} (exists; use --force to regenerate)`);
    skipped++;
    continue;
  }
  const random = mulberry32(recipe.seed);
  let audio = recipe.build(samples(recipe.seconds), random);
  if (recipe.loop) audio = rotateToSmoothestSeam(audio);
  normalize(audio, recipe.peak);

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, encodeWav(audio));
  console.log(
    `write  ${recipe.file}  ${recipe.seconds}s  peak ${recipe.peak}${recipe.loop ? "  loop" : ""}`,
  );
  written++;
}
console.log(`Done: ${written} written, ${skipped} skipped. Output: ${outRoot}`);
