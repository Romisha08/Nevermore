import { SEA_LIMITS } from "./seaPalette";

// ═══════════════════════════════════════════════════════════════════════════
// GLSL for the WebGL sea (design §1.3.1). WebGL 1, no textures. The fragment
// shader works in world units so the sea stays attached to the map.
//
// Motion limits: the swell drifts at about 6 and 10 world units per second and
// the moon ripples at about 6, over features 420, 170 and 38 units wide, so no
// pattern changes faster than about 0.15 Hz (design limit 0.3 Hz). The dither
// is fixed in screen space and never changes over time: nothing flickers.
// ═══════════════════════════════════════════════════════════════════════════

/** One oversized triangle that covers the whole canvas. */
export const SEA_VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/** Pattern drift in world units per second, per layer. A test checks these against SEA_LIMITS.maxSpeed. */
export const SEA_DRIFT = {
  swell: [6, 2],
  fine: [-4, 9],
  ripple: [3, -5],
} as const;

const f = (n: number): string => n.toFixed(4);
const v = (p: readonly [number, number]): string =>
  `vec2(${f(p[0])}, ${f(p[1])})`;

/** The fragment shader. `precision` is highp where supported, otherwise mediump (same code). */
export function seaFragment(precision: "highp" | "mediump"): string {
  return `
precision ${precision} float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uCameraOffset;
uniform float uCameraScale;
uniform vec2 uMoon;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uPurple;
uniform vec3 uPurpleLight;
uniform vec3 uMistLight;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 g = fract(p);
  vec2 u = g * g * (3.0 - 2.0 * g);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 w = (px - uCameraOffset) / uCameraScale;

  // 1. Base: night-mid toward the middle of the screen, night-deep at the edges.
  vec2 uv = px / uResolution;
  float vig = 1.0 - smoothstep(0.2, 0.85, length((uv - vec2(0.5, 0.45)) * vec2(1.0, 1.1)));
  vec3 col = mix(uDeep, uMid, 0.15 + 0.7 * vig);

  // 2. Swell: two drifting noise layers, bent by a very slow third so nothing looks tiled.
  vec2 bend = vec2(noise(w / 900.0 + uTime * 0.002), noise(w / 900.0 + 17.3 - uTime * 0.002)) - 0.5;
  vec2 q = w + bend * 120.0;
  float s1 = noise((q + ${v(SEA_DRIFT.swell)} * uTime) / 420.0);
  float s2 = noise((q + ${v(SEA_DRIFT.fine)} * uTime) / 170.0 + 3.1);
  float swell = s1 * 0.65 + s2 * 0.35;

  // 3. Tint: the brighter swell takes a little moon-purple.
  col = mix(col, uPurple, smoothstep(0.55, 0.95, swell) * ${f(SEA_LIMITS.purpleTint)});

  // 4. Moon glint path: a soft band from the moon toward the castle.
  vec2 ab = vec2(1100.0) - uMoon;
  float t = clamp(dot(w - uMoon, ab) / dot(ab, ab), 0.0, 1.3);
  float d = length(w - (uMoon + ab * t));
  float band = (1.0 - smoothstep(60.0, 380.0, d)) * (1.0 - smoothstep(0.6, 1.3, t));
  // Two ripple octaves on rotated grids, softly thresholded: thresholding a single
  // value-noise grid shows square blobs.
  vec2 rq = mat2(0.8, -0.6, 0.6, 0.8) * (q + ${v(SEA_DRIFT.ripple)} * uTime);
  float ripple = noise(rq / 38.0) * 0.6 + noise(mat2(0.6, 0.8, -0.8, 0.6) * rq / 61.0 + 7.7) * 0.4;
  float glint = band * smoothstep(0.5, 0.95, ripple * 0.6 + s2 * 0.4);
  col = mix(col, uPurpleLight, glint * ${f(SEA_LIMITS.glintPurpleLight)});
  col = mix(col, uMistLight, glint * band * ${f(SEA_LIMITS.glintMistLight)});

  // 5. Dither: about half a colour step, fixed in screen space, to stop banding.
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`;
}
