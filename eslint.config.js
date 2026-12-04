import js from "@eslint/js";
import importPlugin from "eslint-plugin-import";
import reactPlugin from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

import { realmZonesRule } from "./eslint.realmZones.js";

export default tseslint.config(
  // Global ignores
  {
    ignores: ["dist/**", "node_modules/**", "postcss.config.js"],
  },

  // Base JS rules
  js.configs.recommended,

  // TypeScript strict config (provides parser + plugin via typescript-eslint umbrella)
  ...tseslint.configs.strictTypeChecked,

  // TypeScript source files — project-specific rules
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        project: "./tsconfig.app.json",
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.es2020,
      },
    },
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      import: importPlugin,
    },
    rules: {
      // TypeScript — override strict defaults where needed
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
      // Allow non-null assertions with a comment explaining why
      "@typescript-eslint/no-non-null-assertion": "warn",
      // Restrict template expressions is too noisy for a game project
      "@typescript-eslint/restrict-template-expressions": "off",
      // Allow void returns in some callback contexts
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
      "no-unused-vars": "off", // use TS version instead

      // React — using new JSX transform (React 17+)
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-react": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],

      // no-undef: TypeScript handles this; disable to avoid false positives
      "no-undef": "off",

      // Import ordering
      "import/order": [
        "warn",
        {
          groups: [
            "builtin",
            "external",
            ["internal", "unknown"],
            ["parent", "sibling", "index"],
          ],
          pathGroups: [
            { pattern: "react", group: "external", position: "before" },
            { pattern: "@core/**", group: "internal", position: "before" },
            { pattern: "@ui/**", group: "internal", position: "before" },
            { pattern: "@realms/**", group: "internal", position: "after" },
            { pattern: "@assets/**", group: "internal", position: "after" },
            { pattern: "@/**", group: "internal" },
          ],
          pathGroupsExcludedImportTypes: ["builtin"],
          "newlines-between": "ignore",
        },
      ],

      // Cross-realm import prohibition (Spec 04: zones in eslint.realmZones.js)
      "import/no-restricted-paths": realmZonesRule,
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*/realm.config", "../../*/realm.config"],
              message:
                "Cross-realm imports are forbidden. Access other realm configs through @core/routing/realmRegistry.",
            },
          ],
        },
      ],
    },
    settings: {
      react: { version: "detect" },
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
          project: "./tsconfig.app.json",
        },
      },
    },
  },

  // Test files — relaxed rules (Node globals, no project-aware type checking overhead)
  {
    files: ["src/**/*.test.{ts,tsx}", "src/test-setup.ts"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      // Type-aware rules that require project config are expensive in test files;
      // the separate tsconfig.test.json handles TS checking for tests via tsc.
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-return": "off",
    },
  },
);
