import {
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  Object3D,
  Path,
  Shape,
  Vector2,
} from "three";
import type { Material } from "three";

import type { Kit } from "./kit";

// The gear portal (design 5.3.3, task 4.5c): five concentric rings of 48, 40, 32, 24 and 16
// teeth. Each ring is an extruded body with cut-out spokes, instanced teeth and instanced
// rivets, in alternating brass and copper. The rings share one tooth pitch, so they read as
// one mechanism.

export interface RingSpec {
  teeth: number;
  outer: number;
  inner: number;
  spokes: number;
}

export const RING_SPECS: readonly RingSpec[] = [
  { teeth: 48, outer: 3.45, inner: 3.0, spokes: 10 },
  { teeth: 40, outer: 2.82, inner: 2.42, spokes: 10 },
  { teeth: 32, outer: 2.24, inner: 1.86, spokes: 9 },
  { teeth: 24, outer: 1.68, inner: 1.32, spokes: 9 },
  { teeth: 16, outer: 1.14, inner: 0.8, spokes: 8 },
];

export const RING_DEPTH = 0.16;
const TOOTH_HEIGHT = 0.16;
const PER_RADIAN = 26;

function arc(r: number, a0: number, a1: number): Vector2[] {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * PER_RADIAN));
  const pts: Vector2[] = [];
  for (let k = 0; k <= n; k++) {
    const a = a0 + ((a1 - a0) * k) / n;
    pts.push(new Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  return pts;
}

/** Ring body: an annulus with `spokes` windows cut through it. */
function ringShape(spec: RingSpec): Shape {
  const full = Math.PI * 2;
  const shape = new Shape(arc(spec.outer, 0, full).slice(0, -1));
  shape.holes.push(new Path(arc(spec.inner, full, 0).slice(0, -1)));
  const margin = 0.075;
  const wOut = spec.outer - margin;
  const wIn = spec.inner + margin;
  const spokeHalf = 0.11 / ((wOut + wIn) / 2);
  for (let k = 0; k < spec.spokes; k++) {
    const a0 = (k / spec.spokes) * full + spokeHalf;
    const a1 = ((k + 1) / spec.spokes) * full - spokeHalf;
    shape.holes.push(new Path([...arc(wOut, a0, a1), ...arc(wIn, a1, a0)]));
  }
  return shape;
}

/** One tooth with a rounded crown, pointing along +Y from the rim. */
function toothShape(pitch: number): Shape {
  const base = pitch * 0.62;
  const top = pitch * 0.34;
  const pts = [new Vector2(-base / 2, -0.06), new Vector2(base / 2, -0.06), new Vector2(top / 2, TOOTH_HEIGHT * 0.8)];
  for (let k = 1; k < 4; k++) {
    const a = (k / 4) * Math.PI;
    pts.push(new Vector2(Math.cos(a) * (top / 2), TOOTH_HEIGHT * 0.8 + Math.sin(a) * TOOTH_HEIGHT * 0.25));
  }
  pts.push(new Vector2(-top / 2, TOOTH_HEIGHT * 0.8));
  return new Shape(pts);
}

const EXTRUDE = {
  depth: RING_DEPTH,
  bevelEnabled: true,
  bevelThickness: 0.025,
  bevelSize: 0.02,
  bevelSegments: 2,
  curveSegments: 1,
};

export interface Portal {
  rings: Group[];
}

export function buildPortal(kit: Kit, brass: Material, copper: Material, rivetMat: Material): Portal {
  const dummy = new Object3D();
  const rivetGeo = kit.geo(new IcosahedronGeometry(0.03, 1));
  const rings = RING_SPECS.map((spec, i) => {
    const group = new Group();
    group.name = `ring-${String(spec.teeth)}`;
    const mat = i % 2 === 0 ? brass : copper;
    group.add(new Mesh(kit.geo(new ExtrudeGeometry(ringShape(spec), EXTRUDE)), mat));

    const pitch = (Math.PI * 2 * spec.outer) / spec.teeth;
    const teeth = kit.inst(new InstancedMesh(kit.geo(new ExtrudeGeometry(toothShape(pitch), EXTRUDE)), mat, spec.teeth));
    for (let k = 0; k < spec.teeth; k++) {
      const a = (k / spec.teeth) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * spec.outer, Math.sin(a) * spec.outer, 0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.updateMatrix();
      teeth.setMatrixAt(k, dummy.matrix);
    }
    group.add(teeth);

    // Two rivets on every spoke, one at each rim.
    const rivets = kit.inst(new InstancedMesh(rivetGeo, rivetMat, spec.spokes * 2));
    for (let k = 0; k < spec.spokes; k++) {
      const a = (k / spec.spokes) * Math.PI * 2;
      for (const [j, r] of [spec.outer - 0.04, spec.inner + 0.04].entries()) {
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, RING_DEPTH + 0.025);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        rivets.setMatrixAt(k * 2 + j, dummy.matrix);
      }
    }
    group.add(rivets);
    return group;
  });
  return { rings };
}
