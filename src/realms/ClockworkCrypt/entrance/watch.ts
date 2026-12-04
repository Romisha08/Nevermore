import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import type { Material, Texture } from "three";

import { FACE, eyelidAngle } from "./faceParams";
import { INK_NUM, mixNum } from "./colours";
import type { Kit } from "./kit";

// The pocket watch (design 5.3.3, task 4.5b). Built from code only, no model files.
// Units: the case is about 8.6 across. +Z faces the camera, +Y is up (the bow is at 12).

export const CASE_RADIUS = 4.28;
export const DIAL_RADIUS = 3.54;
const HINGE_X = -4.12;
const LID_Z = 0.2;
const v2 = (x: number, y: number) => new Vector2(x, y);

export interface WatchMaterials {
  /** Case and bezel: antique gold with engraved filigree. */
  engraved: Material;
  /** The inner lid plate: filigree at a finer scale. */
  engravedPlate: Material;
  /** Small polished parts: bow, crown, chain, hands, eyelids. */
  brass: Material;
  /** Gear rings: brass and copper with a machined grain. */
  machinedBrass: Material;
  copper: Material;
  bronze: Material;
  plate: Material;
}

export interface WatchTextures {
  filigree: Texture;
  machined: Texture;
  dial: Texture;
}

export interface Watch {
  root: Group;
  /** Hinged front: bezel, dial, face, hands, crystal; its back is the engraved inner plate. */
  lid: Group;
  hour: Group;
  minute: Group;
  eyelids: Group[];
  /** Where the movement (the five rings) sits, inside the case. */
  movement: Group;
  setEyes(opening: number): void;
}

/** A lathe profile given as (radius, depth) pairs, turned about Z. */
function lathe(
  kit: Kit,
  profile: readonly (readonly [number, number])[],
  segments: number,
): LatheGeometry {
  const g = kit.geo(
    new LatheGeometry(
      profile.map(([r, z]) => v2(r, z)),
      segments,
    ),
  );
  g.rotateX(Math.PI / 2);
  return g;
}

/** A symmetric flat outline from its right-hand side (bottom to tip). */
function mirrored(right: readonly (readonly [number, number])[]): Shape {
  const pts = right.map(([x, y]) => v2(x, y));
  const left = [...right]
    .reverse()
    .slice(1, -1)
    .map(([x, y]) => v2(-x, y));
  return new Shape([...pts, ...left]);
}

const HOUR_HAND = [
  [0, -0.42],
  [0.09, -0.4],
  [0.125, -0.32],
  [0.09, -0.24],
  [0.045, -0.2],
  [0.04, 0.95],
  [0.13, 1.0],
  [0.21, 1.11],
  [0.225, 1.24],
  [0.18, 1.36],
  [0.1, 1.44],
  [0.05, 1.5],
  [0.03, 1.6],
  [0, 1.88],
] as const;
const MINUTE_HAND = [
  [0, -0.52],
  [0.075, -0.5],
  [0.1, -0.41],
  [0.065, -0.32],
  [0.03, -0.28],
  [0.028, 2.0],
  [0.1, 2.06],
  [0.135, 2.16],
  [0.095, 2.27],
  [0.04, 2.31],
  [0.022, 2.6],
  [0, 2.92],
] as const;

/** Roman numerals as bars in a local frame: u across, v outward, glyph height 1. */
type Bar = readonly [u: number, v: number, tilt: number, len: number];
function glyphBars(numeral: string): { bars: Bar[]; width: number } {
  const bars: Bar[] = [];
  let u = 0;
  const gap = 0.16;
  for (const ch of numeral) {
    if (ch === "I") {
      bars.push([u, 0.5, 0, 1]);
      u += gap;
    } else if (ch === "V") {
      const t = 0.3;
      bars.push([u + 0.15, 0.5, t, 1.04], [u + 0.45, 0.5, -t, 1.04]);
      u += 0.6 + gap;
    } else {
      const t = 0.46;
      bars.push([u + 0.27, 0.5, t, 1.1], [u + 0.27, 0.5, -t, 1.1]);
      u += 0.54 + gap;
    }
  }
  const width = u - gap;
  return {
    bars: bars.map(([bu, bv, t, l]) => [bu - width / 2, bv, t, l] as const),
    width,
  };
}

const NUMERALS = [
  "XII",
  "I",
  "II",
  "III",
  "IIII",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
];

export function buildWatch(
  kit: Kit,
  m: WatchMaterials,
  t: WatchTextures,
): Watch {
  const root = new Group();
  root.name = "watch";
  const dummy = new Object3D();

  // ---- Case: back, rolled band, rim and the cavity floor (one lathe, 128 segments) ----
  const caseGeo = lathe(
    kit,
    [
      [0.01, -0.98],
      [1.6, -0.96],
      [2.9, -0.9],
      [3.6, -0.8],
      [4.0, -0.66],
      [4.2, -0.5],
      [4.28, -0.32],
      [4.3, -0.14],
      [4.28, 0.0],
      [4.22, 0.11],
      [4.12, 0.18],
      [3.98, 0.18],
      [3.9, 0.1],
      [3.86, -0.02],
      [3.84, -0.66],
      [3.6, -0.7],
      [0.01, -0.7],
    ],
    128,
  );
  const caseMesh = new Mesh(caseGeo, m.engraved);
  root.add(caseMesh);

  // Scroll ornaments round the band, skipping the pendant (12) and the hinge (9).
  const scrollGeo = kit.geo(
    new TorusGeometry(0.13, 0.032, 6, 18, Math.PI * 1.45),
  );
  const ornaments = kit.inst(new InstancedMesh(scrollGeo, m.bronze, 24));
  let placed = 0;
  for (let k = 0; placed < 24 && k < 30; k++) {
    const a = (k / 30) * Math.PI * 2;
    const deg = (a * 180) / Math.PI;
    if (Math.abs(deg - 90) < 14 || Math.abs(deg - 180) < 10) continue;
    const p = { x: Math.cos(a) * 4.31, y: Math.sin(a) * 4.31 };
    dummy.position.set(p.x, p.y, -0.24);
    dummy.lookAt(p.x * 2, p.y * 2, -0.24);
    dummy.rotateZ(k % 2 ? Math.PI : 0);
    dummy.updateMatrix();
    ornaments.setMatrixAt(placed++, dummy.matrix);
  }
  ornaments.count = placed;
  root.add(ornaments);

  // Hinge knuckles on the case (the lid carries the middle one).
  const knuckleGeo = kit.geo(new CylinderGeometry(0.14, 0.14, 0.52, 20));
  for (const y of [-0.62, 0.62]) {
    const k = new Mesh(knuckleGeo, m.brass);
    k.position.set(HINGE_X, y, LID_Z - 0.02);
    root.add(k);
  }

  // ---- Pendant, crown (knurled), bow and its pin ----
  const pendant = new Mesh(
    kit.geo(new CylinderGeometry(0.27, 0.36, 0.6, 32)),
    m.brass,
  );
  pendant.position.set(0, 4.5, -0.35);
  root.add(pendant);
  const crownGeo = kit.geo(
    new LatheGeometry(
      [
        v2(0.01, 0),
        v2(0.4, 0),
        v2(0.46, 0.07),
        v2(0.47, 0.34),
        v2(0.4, 0.43),
        v2(0.2, 0.47),
        v2(0.01, 0.48),
      ],
      48,
    ),
  );
  const crown = new Mesh(crownGeo, m.brass);
  crown.position.set(0, 4.78, -0.35);
  root.add(crown);
  const ridges = kit.inst(
    new InstancedMesh(kit.geo(new BoxGeometry(0.05, 0.26, 0.05)), m.bronze, 40),
  );
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * Math.PI * 2;
    dummy.position.set(
      Math.cos(a) * 0.47,
      4.78 + 0.2,
      -0.35 + Math.sin(a) * 0.47,
    );
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    ridges.setMatrixAt(k, dummy.matrix);
  }
  root.add(ridges);
  const bowGeo = kit.geo(new TorusGeometry(0.98, 0.12, 16, 72, Math.PI * 1.22));
  const bow = new Mesh(bowGeo, m.brass);
  bow.position.set(0, 4.86, -0.35);
  bow.rotation.z = -Math.PI * 0.11;
  root.add(bow);
  const earGeo = kit.geo(new SphereGeometry(0.16, 16, 12));
  for (const sx of [-1, 1]) {
    const ear = new Mesh(earGeo, m.brass);
    ear.position.set(sx * 0.93, 4.53, -0.35);
    root.add(ear);
  }
  const pin = new Mesh(
    kit.geo(new CylinderGeometry(0.06, 0.06, 1.86, 12)),
    m.bronze,
  );
  pin.rotation.z = Math.PI / 2;
  pin.position.set(0, 4.53, -0.35);
  root.add(pin);

  // ---- Chain: oval links rising into the dark, alternating a quarter turn ----
  const LINKS = 48;
  const linkGeo = kit.geo(new TorusGeometry(0.2, 0.055, 8, 20));
  const chain = kit.inst(new InstancedMesh(linkGeo, m.brass, LINKS));
  for (let k = 0; k < LINKS; k++) {
    const s = k * 0.46;
    const x = 0.32 * Math.sin(s * 0.22) - 0.04 * s;
    dummy.position.set(x, 5.95 + s, -0.35 - 0.02 * s);
    dummy.rotation.set(
      0,
      k % 2 ? Math.PI / 2 : 0,
      -0.07 * Math.cos(s * 0.22) + 0.04,
    );
    dummy.scale.set(1, 1.55, 1);
    dummy.updateMatrix();
    chain.setMatrixAt(k, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  root.add(chain);

  // ---- The movement inside the case: plate and the place where the rings sit ----
  const plate = new Mesh(kit.geo(new CircleGeometry(3.84, 96)), m.plate);
  plate.position.z = -0.69;
  root.add(plate);
  const bearings = kit.inst(
    new InstancedMesh(
      kit.geo(new SphereGeometry(0.07, 12, 8)),
      kit.mat(
        new MeshStandardMaterial({
          color: INK_NUM.amber,
          emissive: INK_NUM.amber,
          emissiveIntensity: 0.8,
          roughness: 0.25,
        }),
      ),
      6,
    ),
  );
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    dummy.position.set(Math.cos(a) * 3.62, Math.sin(a) * 3.62, -0.66);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bearings.setMatrixAt(k, dummy.matrix);
  }
  root.add(bearings);
  const movement = new Group();
  movement.name = "movement";
  root.add(movement);

  // ---- The hinged lid (pivot at the hinge, content offset back to the centre) ----
  const lid = new Group();
  lid.name = "lid";
  lid.position.set(HINGE_X, 0, LID_Z);
  root.add(lid);
  const front = new Group();
  front.position.set(-HINGE_X, 0, 0);
  lid.add(front);
  const lidKnuckle = new Mesh(knuckleGeo, m.brass);
  lidKnuckle.scale.set(1, 1.3, 1);
  lid.add(lidKnuckle);

  const bezel = new Mesh(
    lathe(
      kit,
      [
        [3.5, -0.04],
        [3.54, 0.3],
        [3.61, 0.46],
        [3.72, 0.53],
        [3.86, 0.57],
        [3.98, 0.53],
        [4.07, 0.43],
        [4.13, 0.3],
        [4.17, 0.15],
        [4.17, 0.02],
        [4.1, -0.05],
        [3.5, -0.05],
      ],
      128,
    ),
    m.engraved,
  );
  front.add(bezel);
  const bezelRivets = kit.inst(
    new InstancedMesh(kit.geo(new IcosahedronGeometry(0.045, 2)), m.bronze, 32),
  );
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2 + Math.PI / 32;
    dummy.position.set(Math.cos(a) * 3.86, Math.sin(a) * 3.86, 0.585);
    dummy.updateMatrix();
    bezelRivets.setMatrixAt(k, dummy.matrix);
  }
  front.add(bezelRivets);

  const dialMat = kit.mat(
    new MeshStandardMaterial({ map: t.dial, metalness: 0.55, roughness: 0.42 }),
  );
  const dial = new Mesh(kit.geo(new CircleGeometry(DIAL_RADIUS, 128)), dialMat);
  dial.position.z = 0.02;
  front.add(dial);
  const innerPlate = new Mesh(
    kit.geo(new CircleGeometry(3.6, 96)),
    m.engravedPlate,
  );
  // The lid is a solid body: its engraved inner plate sits behind the eyes and eyelids
  // (which reach z -0.3), joined to the bezel by a side wall.
  innerPlate.rotation.y = Math.PI;
  innerPlate.position.z = -0.36;
  front.add(innerPlate);
  const lidWall = new Mesh(
    kit.geo(new CylinderGeometry(3.6, 3.6, 0.32, 128, 1, true)),
    m.engraved,
  );
  lidWall.rotation.x = Math.PI / 2;
  lidWall.position.z = -0.2;
  front.add(lidWall);

  // Raised minute track, Roman numerals and the sub-dial ticks: one instanced bar mesh.
  const barTransforms: {
    x: number;
    y: number;
    rot: number;
    w: number;
    h: number;
  }[] = [];
  for (let k = 0; k < 60; k++) {
    const a = Math.PI / 2 - (k / 60) * Math.PI * 2;
    const long = k % 5 === 0;
    const r = long ? 3.36 : 3.39;
    barTransforms.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      rot: a - Math.PI / 2,
      w: long ? 0.06 : 0.03,
      h: long ? 0.2 : 0.12,
    });
  }
  const GLYPH = 0.36;
  const NUMERAL_R = 2.95;
  NUMERALS.forEach((numeral, k) => {
    const a = Math.PI / 2 - (k / 12) * Math.PI * 2;
    // Upright numerals, so every one reads correctly (radial ones turn upside down at VI).
    const { bars, width } = glyphBars(numeral);
    const r = NUMERAL_R - Math.abs(Math.cos(a)) * width * GLYPH * 0.45;
    const cx = Math.cos(a) * r;
    const cy = Math.sin(a) * r;
    for (const [u, vv, tilt, len] of bars) {
      barTransforms.push({
        x: cx + u * GLYPH,
        y: cy + (vv - 0.5) * GLYPH,
        rot: tilt,
        w: 0.055,
        h: GLYPH * len,
      });
    }
    // Serifs: a short cross bar at the top and foot of the numeral
    for (const s of [-0.5, 0.5]) {
      barTransforms.push({
        x: cx,
        y: cy + s * GLYPH,
        rot: Math.PI / 2,
        w: 0.028,
        h: width * GLYPH + 0.1,
      });
    }
  });
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const cx = sx * FACE.eyeOffset.x;
      const cy = FACE.eyeOffset.y;
      barTransforms.push({
        x: cx + Math.cos(a) * 0.8,
        y: cy + Math.sin(a) * 0.8,
        rot: a - Math.PI / 2,
        w: 0.025,
        h: k % 3 ? 0.06 : 0.1,
      });
    }
  }
  const bars = kit.inst(
    new InstancedMesh(
      kit.geo(new BoxGeometry(1, 1, 0.04)),
      m.bronze,
      barTransforms.length,
    ),
  );
  barTransforms.forEach((b, k) => {
    dummy.position.set(b.x, b.y, 0.045);
    dummy.rotation.set(0, 0, b.rot);
    dummy.scale.set(b.w, b.h, 1);
    dummy.updateMatrix();
    bars.setMatrixAt(k, dummy.matrix);
  });
  dummy.scale.set(1, 1, 1);
  front.add(bars);

  // ---- The face: two sub-dial eyes with sleepy lids, and an engraved smile ----
  const eyeR = FACE.eyeRadius;
  const irisMat = kit.mat(
    new MeshStandardMaterial({
      // A deeper base under the glow keeps the iris warm amber instead of washing to cream.
      color: mixNum(FACE.irisInk, "copper", 0.35),
      emissive: INK_NUM[FACE.irisInk],
      emissiveIntensity: FACE.irisGlow,
      roughness: 0.45,
      metalness: 0,
    }),
  );
  const glintMat = kit.mat(
    new MeshBasicMaterial({ color: INK_NUM[FACE.glintInk] }),
  );
  const eyeGeo = kit.geo(new SphereGeometry(eyeR, 40, 24));
  const glintGeo = kit.geo(new SphereGeometry(eyeR * 0.16, 16, 10));
  const lidGeo = kit.geo(
    new SphereGeometry(eyeR * 1.06, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2),
  );
  const lashGeo = kit.geo(new TorusGeometry(eyeR * 1.06, 0.035, 8, 48));
  const surroundGeo = kit.geo(new TorusGeometry(0.66, 0.05, 12, 64));
  const eyelids: Group[] = [];
  for (const sx of [-1, 1]) {
    const eye = new Group();
    eye.position.set(sx * FACE.eyeOffset.x, FACE.eyeOffset.y, 0.02);
    eye.scale.set(1, 1, 0.5);
    eye.add(new Mesh(eyeGeo, irisMat));
    const glint = new Mesh(glintGeo, glintMat);
    glint.position.set(eyeR * 0.3, -eyeR * 0.28, eyeR * 0.9);
    eye.add(glint);
    const lidPivot = new Group();
    const lidShell = new Mesh(lidGeo, m.brass);
    lidPivot.add(lidShell);
    const lash = new Mesh(lashGeo, m.bronze);
    lash.rotation.x = Math.PI / 2;
    lidPivot.add(lash);
    eye.add(lidPivot);
    eyelids.push(lidPivot);
    front.add(eye);
    const surround = new Mesh(surroundGeo, m.brass);
    surround.position.set(sx * FACE.eyeOffset.x, FACE.eyeOffset.y, 0.04);
    front.add(surround);
  }
  const smileArc = (FACE.smile.arcDeg * Math.PI) / 180;
  const smile = new Mesh(
    kit.geo(
      new TorusGeometry(FACE.smile.radius, FACE.smile.groove, 8, 48, smileArc),
    ),
    m.bronze,
  );
  smile.position.set(0, FACE.smile.centreY, 0.025);
  smile.rotation.z = -Math.PI / 2 - smileArc / 2;
  front.add(smile);
  const dimpleGeo = kit.geo(new SphereGeometry(0.05, 12, 8));
  for (const sx of [-1, 1]) {
    const a = -Math.PI / 2 + sx * (smileArc / 2);
    const d = new Mesh(dimpleGeo, m.bronze);
    d.position.set(
      Math.cos(a) * FACE.smile.radius,
      FACE.smile.centreY + Math.sin(a) * FACE.smile.radius,
      0.025,
    );
    front.add(d);
  }

  // ---- Hands (spade and fleur), with a thin amber edge for the later light trail ----
  const handExtrude = {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 1,
  };
  const edgeMat = kit.mat(
    new MeshBasicMaterial({
      color: INK_NUM.amber,
      transparent: true,
      opacity: 0.55,
    }),
  );
  const makeHand = (
    outline: typeof HOUR_HAND | typeof MINUTE_HAND,
    z: number,
  ) => {
    const g = new Group();
    const geo = kit.geo(new ExtrudeGeometry(mirrored(outline), handExtrude));
    g.add(new Mesh(geo, m.brass));
    const edge = new Mesh(geo, edgeMat);
    edge.scale.set(1.12, 1.025, 1);
    edge.position.z = -0.012;
    g.add(edge);
    g.position.z = z;
    front.add(g);
    return g;
  };
  const hour = makeHand(HOUR_HAND, 0.34);
  const minute = makeHand(MINUTE_HAND, 0.39);
  const arbor = new Mesh(
    kit.geo(new CylinderGeometry(0.13, 0.15, 0.16, 24)),
    m.brass,
  );
  arbor.rotation.x = Math.PI / 2;
  arbor.position.z = 0.42;
  front.add(arbor);
  const arborCap = new Mesh(
    kit.geo(new SphereGeometry(0.09, 16, 10)),
    m.bronze,
  );
  arborCap.position.z = 0.5;
  front.add(arborCap);

  // ---- Crystal: a thin dome with a soft reflection, no crack and no fog ----
  const domeR = (3.62 ** 2 + 0.3 ** 2) / (2 * 0.3);
  const domeTheta = Math.asin(3.62 / domeR);
  const crystalGeo = kit.geo(
    new SphereGeometry(domeR, 96, 8, 0, Math.PI * 2, 0, domeTheta),
  );
  crystalGeo.rotateX(Math.PI / 2);
  const crystal = new Mesh(
    crystalGeo,
    kit.mat(
      new MeshPhysicalMaterial({
        color: INK_NUM.ghost,
        metalness: 0,
        roughness: 0.04,
        transparent: true,
        opacity: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.6,
        depthWrite: false,
        side: DoubleSide,
      }),
    ),
  );
  crystal.position.z = 0.5 - domeR * Math.cos(domeTheta);
  crystal.renderOrder = 2;
  front.add(crystal);

  const setEyes = (opening: number) => {
    for (const e of eyelids) e.rotation.x = eyelidAngle(opening);
  };
  setEyes(FACE.eyeOpening.rest);

  return { root, lid, hour, minute, eyelids, movement, setEyes };
}

/** The shared metals, from the palette (antique gold has a warm copper tint). */
export function watchMaterials(kit: Kit, t: WatchTextures): WatchMaterials {
  const gold = mixNum("brass", "copper", 0.12);
  // Clones share the image (one GPU upload) but carry their own repeat.
  const caseFiligree = kit.tex(t.filigree.clone());
  caseFiligree.repeat.set(12, 2);
  return {
    engraved: kit.mat(
      new MeshStandardMaterial({
        color: gold,
        metalness: 1,
        roughness: 0.36,
        normalMap: caseFiligree,
        normalScale: new Vector2(0.6, 0.6),
        side: DoubleSide,
      }),
    ),
    engravedPlate: kit.mat(
      new MeshStandardMaterial({
        color: gold,
        metalness: 1,
        roughness: 0.4,
        normalMap: t.filigree,
        normalScale: new Vector2(0.7, 0.7),
      }),
    ),
    brass: kit.mat(
      new MeshStandardMaterial({ color: gold, metalness: 1, roughness: 0.28 }),
    ),
    machinedBrass: kit.mat(
      new MeshStandardMaterial({
        color: gold,
        metalness: 1,
        // Polished, no normal map: a machined grain moirés on thin rings and teeth.
        roughness: 0.3,
      }),
    ),
    copper: kit.mat(
      new MeshStandardMaterial({
        color: mixNum("copper", "bronze", 0.2),
        metalness: 1,
        roughness: 0.34,
      }),
    ),
    bronze: kit.mat(
      new MeshStandardMaterial({
        color: mixNum("bronze", "navy", 0.25),
        metalness: 0.9,
        roughness: 0.45,
      }),
    ),
    plate: kit.mat(
      new MeshStandardMaterial({
        color: mixNum("brass", "bronze", 0.45),
        metalness: 1,
        roughness: 0.4,
        normalMap: t.machined,
        normalScale: new Vector2(0.7, 0.7),
      }),
    ),
  };
}
