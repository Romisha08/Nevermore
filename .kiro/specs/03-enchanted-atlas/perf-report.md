# Spec 03: Enchanted Atlas performance report (task F2)

**How measured.** Production build (`vite build`) served by `vite preview`, driven by headless Microsoft Edge 157 through the DevTools protocol (`.verify/cdp-perf.mjs`, `.verify/cdp-hoverdiag.mjs`). One machine: this development PC, GPU reported as *AMD Radeon(TM) Graphics, Direct3D 11* (so the WebGL sea runs on hardware, not software). The lower-end device is **simulated** with DevTools CPU throttling (4× and 6×). **No real low-end laptop, no Firefox, no phone hardware was measured.** Headless Edge paints at about 144 Hz on this machine, so "fps" figures are relative, not a 60 Hz display.

Each mode: fresh load at 1920 × 1080 (one at 1280 × 720), 10 s of idle frames, then 10 s of hovering across all six kingdoms (18 hovers), measuring every animation frame.

## Results (after the F2 fixes below)

| Mode | CPU | First paint | All art drawn | Idle median / p95 / max (ms) | Hover median / p95 / max (ms) | Hover → details median / max (ms) | Sea | Looping animations |
|---|---|---|---|---|---|---|---|---|
| Full, 1920 × 1080 | 1× | 188 ms | 0.8 s | 7.0 / 13.9 / 160 | 6.9 / 13.9 / 299 ¹ | 22 / 145 ¹ | WebGL | 56 |
| Full, 1280 × 720 | 1× | 212 ms | 0.6 s | 6.9 / 7.3 / 56 | 6.9 / 7.1 / 35 | 18 / 25 | WebGL | 56 |
| Full | 4× (simulated) | 424 ms | 2.4 s | 7.1 / 14.0 / 35 | 13.9 / 27.8 / 97 | 62 / 133 | WebGL | 56 |
| Full | 6× (simulated) | 552 ms | 3.1 s | 13.9 / 27.8 / 69 | 27.8 / 76 / 139 | 112 / 189 | WebGL | 57 |
| Lite (`?atlasDetail=lite`) | 1× | 84 ms | 0.6 s | 6.9 / 7.2 / 14 | 7.0 / 13.9 / 104 | 16 / 25 | CSS | 3 ² |
| Lite | 6× (simulated) | 824 ms | 4.3 s | 6.9 / 7.0 / 14 | 13.9 / 41.7 / 153 | 89 / 185 | CSS | 3 ² |
| Reduced motion | 1× | 80 ms | 0.7 s | 6.9 / 7.2 / 7.7 | 6.9 / 7.3 / 125 ¹ | 13 / 17 | WebGL still frame | 0 |
| WebGL turned off | 1× | 144 ms | 0.7 s | 6.9 / 7.1 / 139 | 6.9 / 7.2 / 209 ¹ | 17 / 36 | CSS (automatic fallback) | 56 |
| WebGL turned off | 4× (simulated) | 368 ms | 2.3 s | 13.8 / 14.0 / 42 | 14.0 / 34.8 / 125 | 65 / 168 | CSS | 56 |

¹ The single worst frame of a session; see "First-hover frame" below.
² Morrow's float and glow, and the sound button's glow. No world animation runs in lite.

**Memory.** 60 s of hovering across the kingdoms (83 hovers), garbage collected before and after: JS heap 4.23 MB → 4.79 MB. No sign of a leak in this short run (the design asks for 5 minutes; only 60 s was run).

**DOM.** 259 nodes in full mode, 235 in lite (budget about 300). **Animated layers:** 56 running animations in full mode (budget "about 50"; 45 are world layers, the rest are the sea shimmer, Morrow and the sound button).

**Bundle (from `check-atlas-budget.mjs`).** Atlas chunk 22.9 kB gzip and world chunk 12.1 kB (limit 60 kB). Main bundle 156.7 kB gzip, 0.8 kB above the pre-Spec-03 build (limit 2 kB). Placeholder art 345 kB in 47 SVGs (limit 700 kB, no file over 80 kB).

## Against the design's pass criteria (§11.2)

| Criterion | Result |
|---|---|
| First visible frame under 1 s on an ordinary laptop | Pass (80–212 ms; 824 ms at 6× throttle) |
| Tap to visible selection under 100 ms | Pass at normal speed (median 13–22 ms). At 4× throttle the median is 62 ms but the worst is 133 ms; at 6× the median is 112 ms. **Simulated low-end devices exceed it.** |
| Full mode median 55 fps or better | Pass (median frame 7 ms at 1×, 14 ms at 4×) |
| Full mode: no frame over 50 ms | **Not met in headless Edge.** Each session shows a few isolated 55–160 ms frames, also with the outline filter disabled (see below), so most are this headless setup. Needs a real-device run. |
| Lite mode 30 fps or better | Pass (median frame 7–14 ms, also at 6× throttle) |
| One WebGL context, released on unmount | Pass (unit tests; the sea is a single canvas) |
| CSS fallback when WebGL is missing | Pass (WebGL turned off: CSS sea, no error, everything works) |

## Issues found and fixed

1. **Lite mode was not fully still.** The unvisited kingdoms' sparkle badges kept floating in lite mode (design §8.5 says steady). Fixed: the sparkle floats only in full detail. Lite went from 9 to 3 looping animations.
2. **First hover froze for about 200 ms.** The island outline (CSS `drop-shadow` filter) is prepared by the browser the first time it is drawn. Measured per round of six hovers on a fresh browser: round 1 had one 201 ms frame, rounds 2–3 none; with the filter disabled, none. Fixes: three shadows instead of four, the filter switches on at once instead of transitioning (a transitioned filter repaints the island every frame), and the filter is drawn once, nearly invisibly, while the world loads (`FilterWarmup`). After the fix the worst first-hover frame was 97 ms and 76 ms in two fresh runs; the remaining 55–76 ms frames also occur with the filter disabled.

## Not fixed, recorded

- **The frame monitor does not catch hover-only slowness.** At 6× throttle the idle median is 14 ms (under the 26 ms threshold), so the monitor rightly judges the device healthy and stops after 10 s, as designed (§11.4). While hovering, the median rises to 28 ms. The device stays in full mode. This is the designed behaviour; changing it would reopen an approved decision.
- **The 5-minute heap test, Firefox, real low-end hardware and phones** were not run.
- **The QA overlay (`?atlasPerf=1`, task F1) was not built.** The CDP scripts in `.verify/` measured the same figures. Deferred as nonessential.

**Requires your review:** a run on a real ordinary laptop and a real low-end laptop (Chrome or Edge), and the WebGL sea beside the CSS sea (`?atlasDetail=lite`).
