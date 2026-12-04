import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  FogExp2,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";

import { INK_NUM, mixNum } from "./colours";
import { createKit } from "./kit";
import { RING_SPECS, buildPortal } from "./portal";
import { PORTAL_Z, ringZ } from "./pose";
import type { EntrancePose } from "./pose";
import {
  backdropMap,
  dialMap,
  filigreeNormal,
  glowSprite,
  machinedNormal,
  textureBytes,
} from "./textures";
import { DIAL_RADIUS, buildWatch, watchMaterials } from "./watch";

// The entrance stage (design 5.3.3): one renderer, one scene, at most four lights, fog,
// a procedural environment map, the watch and the gear portal. It draws whatever pose it is
// given; the timeline (task 4.5d) and the engine (task 4.5a) are built after Checkpoint 4a.

export const PIXEL_CAP = 1_000_000;
const DUST = 300;
/** The assembled portal is this much larger than the rings seated in the case. */
const PORTAL_GROWTH = 0.3;
const DEG = Math.PI / 180;

export interface StageStats {
  triangles: number;
  drawCalls: number;
  pixels: number;
  textures: number;
  textureMB: number;
  lights: number;
  dust: number;
}

export interface EntranceStage {
  readonly canvas: HTMLCanvasElement;
  render(pose: EntrancePose): StageStats;
  resize(width: number, height: number): void;
  dispose(): void;
}

export function createEntranceStage(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
): EntranceStage {
  const kit = createKit();
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const size = new Vector2();
  const resize = (w: number, h: number) => {
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, Math.sqrt(PIXEL_CAP / (w * h))),
    );
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(size);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const scene = new Scene();
  const fogColour = mixNum("teal", "navy", 0.55);
  // Matches the backdrop's outer colour, so no edge can show in an angled view.
  scene.background = new Color(INK_NUM.night);
  scene.fog = new FogExp2(fogColour, 0.016);
  const camera = new PerspectiveCamera(44, width / height, 0.1, 120);
  resize(width, height);

  // Environment map from a tiny procedural room: warm panels above, teal below (no HDR file).
  const pmrem = new PMREMGenerator(renderer);
  const room = new Scene();
  const roomMat = (hex: number, k: number) => {
    const mat = kit.mat(
      new MeshBasicMaterial({
        color: new Color(hex).multiplyScalar(k),
        side: BackSide,
      }),
    );
    return mat;
  };
  room.add(
    new Mesh(
      kit.geo(new SphereGeometry(20, 24, 12)),
      roomMat(mixNum("teal", "navy", 0.3), 1),
    ),
  );
  const panel = kit.geo(new BoxGeometry(1, 1, 1));
  for (const [x, y, z, sx, sy, hex, k] of [
    [-9, 12, 8, 14, 4, INK_NUM.amberLight, 3.2],
    [10, 4, 6, 4, 10, INK_NUM.brass, 1.6],
    [0, -12, 0, 24, 2, INK_NUM.teal, 1.2],
    [-12, -2, -6, 3, 8, INK_NUM.amber, 1.4],
  ] as const) {
    const p = new Mesh(
      panel,
      kit.mat(
        new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(k) }),
      ),
    );
    p.position.set(x, y, z);
    p.scale.set(sx, sy, 0.5);
    p.lookAt(0, 0, 0);
    room.add(p);
  }
  const env = pmrem.fromScene(room, 0.03);
  scene.environment = env.texture;

  // Four lights (the cap): warm key from above, cool brass-teal rim, teal sky fill, inner glow.
  const key = new DirectionalLight(INK_NUM.amberLight, 2.6);
  key.position.set(-5, 8, 9);
  const rim = new DirectionalLight(mixNum("brass", "teal", 0.55), 1.8);
  rim.position.set(7, 3, -7);
  const fill = new HemisphereLight(
    mixNum("teal", "mist", 0.3),
    INK_NUM.navy,
    0.55,
  );
  const inner = new PointLight(INK_NUM.amber, 0, 9, 1.6);
  scene.add(key, rim, fill, inner);

  // Textures (five; three at 1024²).
  const filigree = kit.tex(filigreeNormal());
  const machined = kit.tex(machinedNormal());
  const dial = kit.tex(dialMap(DIAL_RADIUS));
  const glow = kit.tex(glowSprite());
  const backdrop = kit.tex(backdropMap());

  // A backdrop sphere (seen from inside): its texture centre faces -Z, and night fills the rest.
  const back = new Mesh(
    kit.geo(new SphereGeometry(80, 48, 24)),
    kit.mat(
      new MeshBasicMaterial({
        map: backdrop,
        fog: false,
        depthWrite: false,
        side: BackSide,
      }),
    ),
  );
  back.rotation.y = Math.PI / 2;
  scene.add(back);

  const mats = watchMaterials(kit, { filigree, machined, dial });
  const watch = buildWatch(kit, mats, { filigree, machined, dial });
  scene.add(watch.root);
  const portal = buildPortal(kit, mats.machinedBrass, mats.copper, mats.bronze);
  for (const ring of portal.rings) watch.movement.add(ring);

  // Three fading ghost copies of the minute hand make the amber light trail (opacity only,
  // design 5.3.3). They share the hand's geometry; each has its own transparent amber material.
  const GHOST_LAG_DEG = [9, 18, 27] as const;
  const GHOST_OPACITY = [0.34, 0.2, 0.1] as const;
  const ghosts = GHOST_LAG_DEG.map(() => {
    const copy = watch.minute.clone(true);
    const materials: MeshBasicMaterial[] = [];
    copy.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const material = kit.mat(
        new MeshBasicMaterial({
          color: INK_NUM.amber,
          transparent: true,
          opacity: 0,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      );
      node.material = material;
      materials.push(material);
    });
    watch.minute.parent?.add(copy);
    return { copy, materials };
  });

  // The amber centre of the portal: a soft sprite, brightened as one slow ramp.
  const centre = new Sprite(
    kit.mat(
      new SpriteMaterial({
        map: glow,
        color: INK_NUM.amberLight,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    ),
  );
  watch.movement.add(centre);
  // Warm light filling the innermost ring's opening (fades in with the glow, never a flash).
  const centreDisc = new Mesh(
    kit.geo(
      new CircleGeometry(RING_SPECS[RING_SPECS.length - 1]?.inner ?? 0.8, 64),
    ),
    kit.mat(
      new MeshBasicMaterial({
        // Amber with a soft falloff (the glow sprite), so the centre is warm, not a flat white.
        color: INK_NUM.amber,
        map: glow,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    ),
  );
  watch.movement.add(centreDisc);

  // Dust motes (at most 400).
  const dustPos: number[] = [];
  for (let k = 0; k < DUST; k++) {
    const r = (s: number) => {
      const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    dustPos.push(
      (r(1) - 0.5) * 22,
      (r(2) - 0.5) * 14 + 1,
      (r(3) - 0.5) * 16 - 2,
    );
  }
  const dustGeo = kit.geo(new BufferGeometry());
  dustGeo.setAttribute("position", new Float32BufferAttribute(dustPos, 3));
  const dust = new Points(
    dustGeo,
    kit.mat(
      new PointsMaterial({
        map: glow,
        color: INK_NUM.amberLight,
        size: 0.09,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    ),
  );
  scene.add(dust);

  const applyPose = (p: EntrancePose) => {
    camera.fov = p.camera.fovDeg;
    camera.position.set(
      p.camera.position.x,
      p.camera.position.y,
      p.camera.position.z,
    );
    camera.up.set(
      Math.sin(-p.camera.rollDeg * DEG),
      Math.cos(p.camera.rollDeg * DEG),
      0,
    );
    camera.lookAt(p.camera.target.x, p.camera.target.y, p.camera.target.z);
    camera.updateProjectionMatrix();

    // Sway is a small roll of the whole watch (a few degrees); the chain pivot comes with 4.5d.
    watch.root.rotation.set(0, p.watch.yawDeg * DEG, p.watch.swayDeg * DEG);
    watch.lid.rotation.y = -p.watch.lidDeg * DEG;
    watch.hour.rotation.z = -p.watch.hourDeg * DEG;
    watch.minute.rotation.z = -p.watch.minuteDeg * DEG;
    watch.setEyes(p.watch.eyeOpening);
    const trail = p.watch.trail ?? 0;
    ghosts.forEach((g, i) => {
      g.copy.visible = trail > 0.001;
      // The hands turn backwards, so the ghosts lag on the other side of the motion.
      g.copy.rotation.z =
        watch.minute.rotation.z + (GHOST_LAG_DEG[i] ?? 0) * DEG;
      for (const m of g.materials) m.opacity = trail * (GHOST_OPACITY[i] ?? 0);
    });

    const portalScale = 1 + PORTAL_GROWTH * p.rings.assembly;
    portal.rings.forEach((ring, i) => {
      ring.position.z = ringZ(i, p.rings.separation, p.rings.assembly);
      ring.rotation.z = (p.rings.spinDeg[i] ?? 0) * DEG;
      ring.scale.setScalar(portalScale);
    });
    const glowK = p.light.centreGlow;
    centreDisc.position.z = PORTAL_Z + 0.02;
    centreDisc.scale.setScalar(portalScale);
    centreDisc.material.opacity = Math.min(0.9, glowK * 1.05);
    centre.position.z = PORTAL_Z + 0.1;
    centre.material.opacity = Math.min(1, glowK * 1.1);
    centre.scale.setScalar(1.4 + 2.4 * glowK);
    inner.intensity = 7 * p.light.inner + 10 * glowK;
    inner.position.set(0, 0, p.rings.assembly > 0 ? PORTAL_Z + 0.4 : -0.2);
    key.intensity = 2.6 * p.light.key;
  };

  return {
    canvas,
    render(p: EntrancePose) {
      applyPose(p);
      renderer.render(scene, camera);
      const textures = kit.textures.filter(
        (x, i, all) => all.findIndex((y) => y.source === x.source) === i,
      );
      return {
        triangles: renderer.info.render.triangles,
        drawCalls: renderer.info.render.calls,
        pixels: size.x * size.y,
        textures: textures.length,
        textureMB: +(
          textures.reduce((s, x) => s + textureBytes(x), 0) / 1048576
        ).toFixed(1),
        lights: 4,
        dust: DUST,
      };
    },
    resize,
    dispose() {
      env.dispose();
      pmrem.dispose();
      scene.clear();
      room.clear();
      kit.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
