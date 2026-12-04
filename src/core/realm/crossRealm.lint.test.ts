// @vitest-environment node
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { ESLint } from "eslint";
import tseslint from "typescript-eslint";
import { beforeAll, describe, expect, it } from "vitest";

// Spec 04 task 1.11 (design §3.14). A minimal ESLint set-up built from the same
// zones module as eslint.config.js. Type-aware linting rejects virtual files,
// so this config uses the plain parser and lints code strings at real paths.

const ROOT = resolve(import.meta.dirname, "../../..");
const RULE = "import/no-restricted-paths";

interface ZonesModule {
  realmZonesRule: unknown[];
}

let eslint: ESLint;

beforeAll(async () => {
  // Loaded at runtime: neither module ships TypeScript types.
  const zones = (await import(
    /* @vite-ignore */ pathToFileURL(resolve(ROOT, "eslint.realmZones.js")).href
  )) as ZonesModule;
  // A variable specifier: the package has no types, so a literal import fails TS7016.
  const pluginName = "eslint-plugin-import";
  const importPlugin: unknown = (
    (await import(/* @vite-ignore */ pluginName)) as { default: unknown }
  ).default;
  eslint = new ESLint({
    cwd: ROOT,
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ["**/*.ts", "**/*.tsx"],
        languageOptions: {
          parser: tseslint.parser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { import: importPlugin as ESLint.Plugin },
        settings: {
          "import/resolver": {
            typescript: {
              alwaysTryTypes: true,
              project: resolve(ROOT, "tsconfig.app.json"),
            },
          },
        },
        rules: { [RULE]: zones.realmZonesRule as ["error", unknown] },
      },
    ],
  });
}, 60_000);

async function problems(file: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, {
    filePath: resolve(ROOT, file),
  });
  return result.messages.map((m) => `${m.ruleId ?? "parser"}: ${m.message}`);
}

const WILDS = "src/realms/WhisperingWilds/scene.tsx";
const WILDS_NESTED = "src/realms/WhisperingWilds/components/Probe.tsx";

const MUST_FAIL: [string, string, string][] = [
  [
    "another realm by @realms alias",
    WILDS,
    "import { peculiarAtelierConfig } from '@realms/PeculiarAtelier/realm.config'\nexport { peculiarAtelierConfig }",
  ],
  [
    "another realm by @/realms alias",
    WILDS,
    "import { peculiarAtelierConfig } from '@/realms/PeculiarAtelier/realm.config'\nexport { peculiarAtelierConfig }",
  ],
  [
    "another realm by a relative path",
    WILDS_NESTED,
    "import Crypt from '../../ClockworkCrypt/scene'\nexport { Crypt }",
  ],
  [
    "another realm by dynamic import()",
    WILDS,
    "export const load = () => import('@realms/HollowHearth/scene')",
  ],
  [
    "a realm’s internals from src/core",
    "src/core/realm/probe.ts",
    "export * from '@realms/WhisperingWilds/index'",
  ],
  [
    "scene internals from a realm",
    WILDS,
    "import { ATLAS_LAYOUT } from '@/scenes/Atlas/atlasLayout'\nexport { ATLAS_LAYOUT }",
  ],
];

const MUST_PASS: [string, string, string][] = [
  [
    "its own realm (alias and relative)",
    WILDS,
    "import { whisperingWildsConfig } from '@realms/WhisperingWilds/realm.config'\nimport * as own from './index'\nexport { whisperingWildsConfig, own }",
  ],
  [
    "@core, @ui and @/hooks",
    WILDS,
    "import { levelOf } from '@core/realm/restoration'\nimport { Hotspot } from '@ui/Hotspot'\nimport { useAudio } from '@/hooks/useAudio'\nexport { levelOf, Hotspot, useAudio }",
  ],
  [
    "the realm registry",
    WILDS,
    "import { realmRegistry } from '@core/routing/realmRegistry'\nexport { realmRegistry }",
  ],
  [
    "realm.config.ts from src/core",
    "src/core/routing/probe.ts",
    "import { hollowHearthConfig } from '@realms/HollowHearth/realm.config'\nexport { hollowHearthConfig }",
  ],
  [
    "scene.tsx from src/core (static and dynamic)",
    "src/core/routing/probe.ts",
    "import Wilds from '@realms/WhisperingWilds/scene'\nexport const load = () => import('@realms/ClockworkCrypt/scene')\nexport { Wilds }",
  ],
];

describe("cross-realm import rule (REQ-R10-02, R10-03)", () => {
  it.each(MUST_FAIL)(
    "rejects %s",
    async (_name, file, code) => {
      const found = await problems(file, code);
      expect(
        found.filter((m) => m.startsWith(RULE)),
        found.join("\n"),
      ).toHaveLength(1);
    },
    30_000,
  );

  it.each(MUST_PASS)(
    "allows %s",
    async (_name, file, code) => {
      expect(await problems(file, code)).toEqual([]);
    },
    30_000,
  );

  it("the project config uses the same zones and keeps the old no-restricted-imports block", async () => {
    const zones = (await import(
      /* @vite-ignore */ pathToFileURL(resolve(ROOT, "eslint.realmZones.js"))
        .href
    )) as ZonesModule;
    const project = new ESLint({ cwd: ROOT });
    const config = (await project.calculateConfigForFile(
      resolve(ROOT, WILDS),
    )) as { rules: Record<string, unknown> };
    expect(config.rules[RULE]).toEqual([2, ...zones.realmZonesRule.slice(1)]);
    expect(config.rules["no-restricted-imports"]).toEqual([
      2,
      {
        patterns: [
          {
            group: ["../*/realm.config", "../../*/realm.config"],
            message:
              "Cross-realm imports are forbidden. Access other realm configs through @core/routing/realmRegistry.",
          },
        ],
      },
    ]);
  }, 30_000);
});
