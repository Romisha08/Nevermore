import type { BufferGeometry, InstancedMesh, Material, Texture } from "three";

// Every GPU resource the entrance creates goes through a Kit, so end() can release all of it
// (design 5.3.3, "Releasing").

export interface Kit {
  geo<T extends BufferGeometry>(g: T): T;
  mat<T extends Material>(m: T): T;
  tex<T extends Texture>(t: T): T;
  inst<T extends InstancedMesh>(m: T): T;
  readonly textures: readonly Texture[];
  dispose(): void;
}

export function createKit(): Kit {
  const geos: BufferGeometry[] = [];
  const mats: Material[] = [];
  const texs: Texture[] = [];
  const insts: InstancedMesh[] = [];
  return {
    geo: (g) => (geos.push(g), g),
    mat: (m) => (mats.push(m), m),
    tex: (t) => (texs.push(t), t),
    inst: (m) => (insts.push(m), m),
    textures: texs,
    dispose() {
      for (const x of insts) x.dispose();
      for (const x of geos) x.dispose();
      for (const x of mats) x.dispose();
      for (const x of texs) x.dispose();
      insts.length = 0;
      geos.length = 0;
      mats.length = 0;
      texs.length = 0;
    },
  };
}
