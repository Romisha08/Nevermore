// Spec 04 task 1.11 (design §3.14): the one definition of the cross-realm
// import zones. eslint.config.js and src/core/realm/crossRealm.lint.test.ts
// both import it, so the rule and its test cannot drift apart.
//
// Rule: import/no-restricted-paths (eslint-plugin-import, already installed).
// It judges the resolved file, so @realms/…, @/realms/… and relative paths are
// all caught. Paths are plain folders, not globs, so they work on Windows too.

/** Realm folder names under src/realms (PascalCase, realm-authoring.md). */
export const REALM_DIRS = [
  "WhisperingWilds",
  "MidnightAthenaeum",
  "ClockworkCrypt",
  "ThornveilConservatory",
  "PeculiarAtelier",
  "HollowHearth",
];

/** The project root; zone paths are resolved against it, whatever the cwd. */
export const REALM_ZONES_BASE = import.meta.dirname;

const REALM_MESSAGE =
  "Realms are independent modules. Shared logic goes in src/core, shared UI in src/ui.";
const ENTRY_MESSAGE =
  "Only a realm's realm.config.ts and scene.tsx may be imported from outside it (the registry and the loader map).";
const SCENES_MESSAGE =
  "Realms must not use scene internals. Use the shared adapter in src/core/realm.";

export const realmZones = [
  // 1. A realm never imports another realm.
  ...REALM_DIRS.map((own) => ({
    target: `./src/realms/${own}`,
    from: REALM_DIRS.filter((other) => other !== own).map(
      (other) => `./src/realms/${other}`,
    ),
    message: REALM_MESSAGE,
  })),
  // 2. Shared code reaches into realms only through realm.config.ts and scene.tsx.
  {
    target: ["./src/core", "./src/ui", "./src/hooks", "./src/scenes"],
    from: "./src/realms",
    except: REALM_DIRS.flatMap((dir) => [
      `./${dir}/realm.config.ts`,
      `./${dir}/scene.tsx`,
    ]),
    message: ENTRY_MESSAGE,
  },
  // 3. Realms never import scene internals (Atlas, Opening, SocietyIntro).
  {
    target: "./src/realms",
    from: "./src/scenes",
    message: SCENES_MESSAGE,
  },
];

// 4 and 5. Spec 04 amendment A8 (task 4.5a, REQ-R13-19): `three` is importable only from
// src/realms/ClockworkCrypt/entrance/, and nothing may import the addons, WebGPU or TSL builds or
// the five addon-only type packages. The resolver may resolve `three` to its JS build or to
// @types/three, so both folders are listed.
const THREE_MESSAGE =
  "Three.js is used only by the Clockwork Crypt entrance (src/realms/ClockworkCrypt/entrance/), through a dynamic import.";
const ADDON_MESSAGE =
  "Three.js addons, WebGPU, TSL and the addon-only packages are not allowed (Spec 04 REQ-R13-19).";
const CRYPT = "./src/realms/ClockworkCrypt";
export const threeZones = [
  {
    target: [
      "./src/App.tsx",
      "./src/main.tsx",
      "./src/test-setup.ts",
      "./src/core",
      "./src/ui",
      "./src/hooks",
      "./src/scenes",
      "./src/styles",
      ...REALM_DIRS.filter((d) => d !== "ClockworkCrypt").map(
        (d) => `./src/realms/${d}`,
      ),
      ...[
        "components",
        "challenges",
        "characters",
        "content",
        "clockworkCryptSpec.ts",
        "scene.tsx",
        "index.ts",
        "realm.config.ts",
      ].map((p) => `${CRYPT}/${p}`),
    ],
    from: ["./node_modules/three", "./node_modules/@types/three"],
    message: THREE_MESSAGE,
  },
  {
    target: "./src",
    from: [
      "./node_modules/three/examples",
      "./node_modules/three/src/nodes",
      "./node_modules/three/build/three.webgpu.js",
      "./node_modules/three/build/three.webgpu.nodes.js",
      "./node_modules/three/build/three.tsl.js",
      "./node_modules/@types/three/examples",
      "./node_modules/@types/three/src/nodes",
      "./node_modules/@types/three/build/three.webgpu.d.ts",
      "./node_modules/@types/three/build/three.webgpu.nodes.d.ts",
      "./node_modules/@types/three/build/three.tsl.d.ts",
      "./node_modules/fflate",
      "./node_modules/meshoptimizer",
      "./node_modules/@tweenjs",
      "./node_modules/@dimforge",
      "./node_modules/@types/stats.js",
    ],
    message: ADDON_MESSAGE,
  },
];

/** The rule options, as eslint.config.js and the test use them. */
export const realmZonesRule = [
  "error",
  { zones: [...realmZones, ...threeZones], basePath: REALM_ZONES_BASE },
];
