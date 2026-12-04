// @vitest-environment node
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { ESLint } from "eslint";
import tseslint from "typescript-eslint";
import { beforeAll, describe, expect, it } from "vitest";

// Task 4.5a (REQ-R13-19): `three` only inside the Crypt entrance; no addons, WebGPU or TSL, and
// none of the addon-only packages anywhere. Same minimal ESLint set-up as crossRealm.lint.test.ts.

const ROOT = resolve(import.meta.dirname, "../../../..");
const RULE = "import/no-restricted-paths";

let eslint: ESLint;

beforeAll(async () => {
  const zones = (await import(/* @vite-ignore */ pathToFileURL(resolve(ROOT, "eslint.realmZones.js")).href)) as { realmZonesRule: unknown[] };
  const pluginName = "eslint-plugin-import";
  const importPlugin: unknown = ((await import(/* @vite-ignore */ pluginName)) as { default: unknown }).default;
  eslint = new ESLint({
    cwd: ROOT,
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ["**/*.ts", "**/*.tsx"],
        languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
        plugins: { import: importPlugin as ESLint.Plugin },
        settings: { "import/resolver": { typescript: { alwaysTryTypes: true, project: resolve(ROOT, "tsconfig.app.json") } } },
        rules: { [RULE]: zones.realmZonesRule as ["error", unknown] },
      },
    ],
  });
}, 60_000);

async function restricted(file: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: resolve(ROOT, file) });
  return result.messages.filter((m) => m.ruleId === RULE).map((m) => m.message);
}

const ENTRANCE = "src/realms/ClockworkCrypt/entrance/probe.ts";

describe("Three.js import discipline (REQ-R13-19)", () => {
  it("allows `three` inside the entrance folder", async () => {
    expect(await restricted(ENTRANCE, "import { Scene } from 'three'\nexport { Scene }")).toEqual([]);
  }, 30_000);

  it.each([
    ["the Crypt's components", "src/realms/ClockworkCrypt/components/Probe.tsx"],
    ["the Crypt's spec", "src/realms/ClockworkCrypt/clockworkCryptSpec.ts"],
    ["another realm", "src/realms/WhisperingWilds/components/Probe.tsx"],
    ["shared core code", "src/core/realm/probe.ts"],
    ["the Atlas", "src/scenes/Atlas/probe.ts"],
  ])("rejects `three` from %s", async (_name, file) => {
    expect(await restricted(file, "import { Scene } from 'three'\nexport { Scene }")).toHaveLength(1);
  }, 30_000);

  it.each([
    ["three/addons", "import { OrbitControls } from 'three/addons/controls/OrbitControls.js'\nexport { OrbitControls }"],
    ["three/examples", "import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'\nexport { OrbitControls }"],
    ["three/webgpu", "import { WebGPURenderer } from 'three/webgpu'\nexport { WebGPURenderer }"],
    ["three/tsl", "import { color } from 'three/tsl'\nexport { color }"],
    ["fflate", "import { unzipSync } from 'fflate'\nexport { unzipSync }"],
    ["meshoptimizer", "import * as m from 'meshoptimizer'\nexport { m }"],
  ])("rejects %s even inside the entrance", async (_name, code) => {
    expect((await restricted(ENTRANCE, code)).length).toBeGreaterThanOrEqual(1);
  }, 30_000);
});
