// Spec 04 task 4.0, gate spike (design 5.3.4). Throw-away: the real entrance is built in 4.5a to 4.5d.
// A minimal entrance with the parts the gates name: renderer, scene, camera, instanced meshes,
// lights and PMREMGenerator, at about 160,000 triangles. Lazy-loaded by main.ts only.
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  FogExp2,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import type { BufferGeometry as Geo, Material, Texture } from "three";

import { CRYPT_INK } from "@realms/ClockworkCrypt/content/palette";

const PIXEL_CAP = 1_000_000;
const FPS_CAP = 60;
const RING_TEETH = [48, 40, 32, 24, 16] as const;
const RIVETS = 340;
const DUST = 400;
const DURATION_S = 7;

export interface EntranceOptions {
  width: number;
  height: number;
  /** Loop the 7 s timeline (perf measurement) instead of ending at 7 s. */
  loop?: boolean;
  onEnd?: () => void;
  /** Called after each drawn frame (measurement only). */
  onDraw?: (now: number) => void;
}

export interface EntranceHandle {
  readonly canvas: HTMLCanvasElement;
  readonly triangles: number;
  readonly drawCalls: number;
  readonly pixels: number;
  /** Draw the frame at time t (seconds) without starting the clock. */
  renderAt(t: number): void;
  play(): void;
  end(): void;
}

const c = (hex: string) => new Color(hex);

export function createEntrance(
  host: HTMLElement,
  opts: EntranceOptions,
): EntranceHandle {
  const geos: Geo[] = [];
  const mats: Material[] = [];
  const texs: Texture[] = [];
  const g = <T extends Geo>(x: T) => (geos.push(x), x);
  const m = <T extends Material>(x: T) => (mats.push(x), x);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.entranceCanvas = "";
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(canvas);

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const ratio = Math.min(
    window.devicePixelRatio || 1,
    Math.sqrt(PIXEL_CAP / (opts.width * opts.height)),
  );
  renderer.setPixelRatio(ratio);
  renderer.setSize(opts.width, opts.height, false);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  const size = renderer.getDrawingBufferSize(new Vector2());

  const scene = new Scene();
  scene.background = c(CRYPT_INK.navy);
  scene.fog = new FogExp2(c(CRYPT_INK.teal).getHex(), 0.03);

  // Environment map from a tiny procedural scene, so no HDR file is downloaded (design 5.3.3).
  const pmrem = new PMREMGenerator(renderer);
  const envScene = new Scene();
  envScene.add(
    new Mesh(
      g(new SphereGeometry(10, 16, 8)),
      m(new MeshBasicMaterial({ color: c(CRYPT_INK.teal), side: BackSide })),
    ),
  );
  for (const [x, y, hex] of [
    [4, 6, CRYPT_INK.amberLight],
    [-6, 2, CRYPT_INK.brass],
    [2, -5, CRYPT_INK.amber],
  ] as const) {
    const box = new Mesh(
      g(new BoxGeometry(3, 3, 0.2)),
      m(new MeshBasicMaterial({ color: c(hex) })),
    );
    box.position.set(x, y, -8);
    box.lookAt(0, 0, 0);
    envScene.add(box);
  }
  const envRT = pmrem.fromScene(envScene, 0.04);
  texs.push(envRT.texture);
  scene.environment = envRT.texture;

  // Four lights at most (design 5.3.3).
  scene.add(new AmbientLight(c(CRYPT_INK.teal), 0.6));
  const key = new DirectionalLight(c(CRYPT_INK.amber), 0);
  key.position.set(2, 6, 6);
  const rim = new DirectionalLight(c(CRYPT_INK.brass), 0.9);
  rim.position.set(-5, -2, -4);
  const inner = new PointLight(c(CRYPT_INK.amberLight), 0, 12);
  inner.position.set(0, 0, 0.6);
  scene.add(key, rim, inner);

  const brass = m(
    new MeshStandardMaterial({
      color: c(CRYPT_INK.brass),
      metalness: 0.9,
      roughness: 0.35,
    }),
  );
  const copper = m(
    new MeshStandardMaterial({
      color: c(CRYPT_INK.copper),
      metalness: 0.85,
      roughness: 0.4,
    }),
  );
  const bronze = m(
    new MeshStandardMaterial({
      color: c(CRYPT_INK.bronze),
      metalness: 0.8,
      roughness: 0.45,
    }),
  );

  const rig = new Object3D();
  scene.add(rig);

  // Case: a lathe profile with a rolled rim, 128 segments.
  const profile: Vector2[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 23) * Math.PI;
    profile.push(new Vector2(4.2 + 0.35 * Math.sin(a), 0.5 * Math.cos(a)));
  }
  const watchCase = new Mesh(g(new LatheGeometry(profile, 128)), brass);
  watchCase.rotation.x = Math.PI / 2;
  rig.add(watchCase);

  // Five rings, each a torus body with instanced teeth.
  const dummy = new Object3D();
  const toothGeo = g(new BoxGeometry(0.22, 0.3, 0.18, 3, 3, 3));
  const rings: Object3D[] = [];
  RING_TEETH.forEach((teeth, i) => {
    const radius = 3.4 - i * 0.62;
    const group = new Object3D();
    const mat = i % 2 === 0 ? brass : copper;
    group.add(new Mesh(g(new TorusGeometry(radius, 0.12, 16, 192)), mat));
    const inst = new InstancedMesh(toothGeo, mat, teeth);
    for (let k = 0; k < teeth; k++) {
      const a = (k / teeth) * Math.PI * 2;
      dummy.position.set(
        Math.cos(a) * (radius + 0.2),
        Math.sin(a) * (radius + 0.2),
        0,
      );
      dummy.rotation.set(0, 0, a);
      dummy.updateMatrix();
      inst.setMatrixAt(k, dummy.matrix);
    }
    group.add(inst);
    rings.push(group);
    rig.add(group);
  });

  // Rivets on the case (instanced) and 60 minute ticks.
  const rivets = new InstancedMesh(
    g(new IcosahedronGeometry(0.05, 3)),
    bronze,
    RIVETS,
  );
  for (let k = 0; k < RIVETS; k++) {
    const a = (k / RIVETS) * Math.PI * 2;
    const r = 4.2 + (k % 2) * 0.22;
    dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.45);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    rivets.setMatrixAt(k, dummy.matrix);
  }
  rig.add(rivets);
  const ticks = new InstancedMesh(
    g(new BoxGeometry(0.04, 0.22, 0.04)),
    brass,
    60,
  );
  for (let k = 0; k < 60; k++) {
    const a = (k / 60) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 3.9, Math.sin(a) * 3.9, 0.1);
    dummy.rotation.set(0, 0, a + Math.PI / 2);
    dummy.updateMatrix();
    ticks.setMatrixAt(k, dummy.matrix);
  }
  rig.add(ticks);

  // Amber centre (grows monotonically during the dolly) and dust motes.
  const centreMat = m(
    new MeshBasicMaterial({
      color: c(CRYPT_INK.amber),
      transparent: true,
      opacity: 0,
    }),
  );
  const centre = new Mesh(g(new SphereGeometry(0.4, 24, 12)), centreMat);
  rig.add(centre);
  const dustPos: number[] = [];
  for (let k = 0; k < DUST; k++)
    dustPos.push(
      Math.sin(k * 12.9898) * 0.5 * 16,
      Math.sin(k * 78.233) * 0.5 * 10,
      Math.sin(k * 37.719) * 0.5 * 14,
    );
  const dustGeo = g(new BufferGeometry());
  dustGeo.setAttribute("position", new Float32BufferAttribute(dustPos, 3));
  const dust = new Points(
    dustGeo,
    m(
      new PointsMaterial({
        color: c(CRYPT_INK.amberLight),
        size: 0.04,
        transparent: true,
        opacity: 0.6,
      }),
    ),
  );
  scene.add(dust);

  const camera = new PerspectiveCamera(44, opts.width / opts.height, 0.1, 60);

  // A pure time-to-pose mapping, like the real entranceTimeline.ts will be.
  const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const pose = (t: number) => {
    key.intensity = 2.4 * ease(t / 1.0);
    inner.intensity = 6 * ease((t - 2.4) / 1.2);
    rings.forEach((ring, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      ring.rotation.z = dir * (((6 + i * 4.5) * Math.PI) / 180) * t; // 6 to 24 degrees per second
      const apart = ease((t - 3.6) / 0.7) - ease((t - 4.3) / 0.7);
      ring.position.z = apart * (i - 2) * 0.9;
    });
    centreMat.opacity = ease((t - 4.6) / 1.6);
    centre.scale.setScalar(1 + 3 * ease((t - 5.0) / 1.2));
    rig.rotation.y = 0.35 * (1 - ease((t - 1.0) / 3.0));
    rig.rotation.x = 0.04 * Math.sin(t * 0.9);
    camera.position.set(0, 0, 14 - 12 * ease((t - 5.0) / 1.2));
    camera.lookAt(0, 0, 0);
    dust.rotation.y = t * 0.02;
  };

  pose(0);
  renderer.render(scene, camera);
  const triangles = renderer.info.render.triangles;
  const drawCalls = renderer.info.render.calls;

  let raf = 0;
  let start = 0;
  let lastDraw = 0;
  let ended = false;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    // Frame-rate cap that holds 60 on high-refresh displays (fixed-step schedule, no drift).
    const step = 1000 / FPS_CAP;
    if (now - lastDraw < step * 0.9) return;
    lastDraw = Math.max(lastDraw + step, now - step);
    let t = (now - start) / 1000;
    if (t >= DURATION_S) {
      if (!opts.loop) return end();
      start = now;
      t = 0;
    }
    pose(t);
    renderer.render(scene, camera);
    opts.onDraw?.(now);
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    end();
  };
  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!ended && start) raf = requestAnimationFrame(frame);
  };
  canvas.addEventListener("webglcontextlost", onLost);
  document.addEventListener("visibilitychange", onVisibility);

  function end() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    canvas.removeEventListener("webglcontextlost", onLost);
    document.removeEventListener("visibilitychange", onVisibility);
    for (const x of geos) x.dispose();
    for (const x of mats) x.dispose();
    for (const x of texs) x.dispose();
    for (const x of [...rings.map((r) => r.children[1]), rivets, ticks])
      (x as InstancedMesh).dispose();
    envRT.dispose();
    pmrem.dispose();
    scene.clear();
    envScene.clear();
    renderer.renderLists.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    opts.onEnd?.();
  }

  return {
    canvas,
    triangles,
    drawCalls,
    pixels: size.x * size.y,
    renderAt(t: number) {
      pose(t);
      renderer.render(scene, camera);
    },
    play() {
      start = performance.now();
      lastDraw = start - 1000 / FPS_CAP;
      raf = requestAnimationFrame(frame);
    },
    end,
  };
}
